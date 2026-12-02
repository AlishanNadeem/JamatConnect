import { useRoute } from "@react-navigation/native"
import { useStripe } from "@stripe/stripe-react-native"
import { useCallback, useMemo } from "react"
import { useSelector } from "react-redux"
import { STRIPE_PUBLISHABLE_KEY } from "../../config/env"
import { useModal } from "../../contexts/ModalContext"
import { formatDate } from "../../helpers/date"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { useGetAdCreditBalanceQuery } from "../../redux/apis/AdCredit"
import {
    useConfirmBillboardPurchaseMutation,
    useCreateBillboardPurchaseIntentMutation,
    useGetBillboardPricingQuery,
    useGetMyBillboardQuery,
} from "../../redux/apis/Billboard"
import {
    useDeleteSpecialMutation,
    useGetMySpecialsQuery,
    useToggleSpecialActiveMutation,
} from "../../redux/apis/Special"
import { selectUser } from "../../redux/selectors"

const formatMoney = (cents, currency) => {
    const amount = ((Number(cents) || 0) / 100).toFixed(2)
    return `${String(currency || "aud").toUpperCase()} ${amount}`
}

const useBusinessSpecialsController = () => {
    const { params } = useRoute()
    const business_id = params?._id
    const current_user = useSelector(selectUser)
    const { showConfirmModal, showInfoModal } = useModal()
    const { initPaymentSheet, presentPaymentSheet } = useStripe()

    const query_params = useMemo(() => ({
        business: business_id,
    }), [business_id])

    const {
        data,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useGetMySpecialsQuery(query_params, { skip: !business_id })

    const {
        data: billboard_response,
        refetch: refetch_billboard,
    } = useGetMyBillboardQuery(
        { business: business_id },
        { skip: !business_id },
    )

    const {
        data: pricing_response,
    } = useGetBillboardPricingQuery()

    const {
        data: credit_response,
        refetch: refetch_credits,
    } = useGetAdCreditBalanceQuery()

    const ad_credits = credit_response?.data?.ad_credits ?? 0

    const [toggleActive, { isLoading: is_toggling }] = useToggleSpecialActiveMutation()
    const [deleteSpecial, { isLoading: is_deleting }] = useDeleteSpecialMutation()
    const [createIntent, { isLoading: is_creating_intent }] = useCreateBillboardPurchaseIntentMutation()
    const [confirmPurchase, { isLoading: is_confirming }] = useConfirmBillboardPurchaseMutation()

    const specials = data?.data ?? []
    const billboard = billboard_response?.data ?? null

    const monthly_price_cents = pricing_response?.data?.monthly_price_cents
        ?? billboard_response?.pricing?.monthly_price_cents
        ?? 4716
    const currency = pricing_response?.data?.currency
        ?? billboard_response?.pricing?.currency
        ?? "aud"
    const price_label = formatMoney(monthly_price_cents, currency)

    const live_special = useMemo(() => {
        const now = Date.now()
        return specials.find((item) => (
            item.is_active
            && !item.is_expired
            && (!item.expires_at || new Date(item.expires_at).getTime() > now)
        )) || null
    }, [specials])

    const billboard_status_label = useMemo(() => {
        if (!billboard) return null
        if (billboard.status === "active") {
            return billboard.ends_at
                ? `Sponsored active · ends ${formatDate(billboard.ends_at)}`
                : "Sponsored active"
        }
        if (billboard.status === "waitlisted") {
            const pos = billboard.waitlist_position
            return pos
                ? `Waitlisted · position #${pos}`
                : "Waitlisted for Sponsored"
        }
        return null
    }, [billboard])

    const onRefresh = useCallback(() => {
        refetch()
        refetch_billboard()
        refetch_credits()
    }, [refetch, refetch_billboard, refetch_credits])

    const promptBuyCredits = useCallback(() => {
        showInfoModal({
            title: "Ad Credit Needed",
            message: "Your account needs 1 ad credit to post another live special.",
            button_text: "Buy Credits",
            onConfirm: () => navigate(ROUTES.BUY_AD_CREDITS),
        })
    }, [showInfoModal])

    const onCreate = useCallback(() => {
        if (live_special && ad_credits < 1) {
            promptBuyCredits()
            return
        }

        navigate(ROUTES.CREATE_SPECIAL, { business_id })
    }, [ad_credits, business_id, live_special, promptBuyCredits])

    const onVerifyCode = useCallback(() => {
        navigate(ROUTES.VERIFY_REDEMPTION, { business_id })
    }, [business_id])

    const onSpecialPress = useCallback((item) => {
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(item._id) })
    }, [])

    const onEdit = useCallback((item) => {
        navigate(ROUTES.CREATE_SPECIAL, { _id: String(item._id), business_id })
    }, [business_id])

    const onClaimBillboard = useCallback(async () => {
        if (!business_id) return

        if (billboard) {
            showInfoModal({
                title: "Already Queued",
                message: billboard_status_label || "This business already has a Sponsored slot.",
            })
            return
        }

        if (!live_special) {
            showInfoModal({
                title: "No Live Special",
                message: "Post an active special first, then claim Sponsored.",
            })
            return
        }

        if (!STRIPE_PUBLISHABLE_KEY) {
            showInfoModal({
                title: "Payments Unavailable",
                message: "Stripe is not configured in this build yet.",
            })
            return
        }

        const confirmed = await showConfirmModal({
            title: "Get Sponsored",
            message: `Promote "${live_special.title}" on Home and Specials for ${price_label} / month (30-day term). If all 5 slots are taken, you join the waitlist after payment.`,
        })
        if (!confirmed) return

        try {
            const intent = await createIntent({
                business: business_id,
                special: live_special._id,
            }).unwrap()

            if (intent?.data?.already_paid) {
                const slot = intent?.data?.slot
                refetch_billboard()
                showInfoModal({
                    title: slot?.status === "active" ? "Sponsored Active" : "Waitlisted",
                    message: intent?.message || "Billboard purchase completed.",
                })
                return
            }

            const secret = intent?.data?.client_secret
            const payment_intent_id = intent?.data?.payment_intent_id

            if (!secret || !payment_intent_id) {
                showInfoModal({
                    title: "Unable to Start Payment",
                    message: "Please try again.",
                })
                return
            }

            const init = await initPaymentSheet({
                merchantDisplayName: "Jamat Connect",
                paymentIntentClientSecret: secret,
            })

            if (init.error) {
                showInfoModal({
                    title: "Unable to Start Payment",
                    message: init.error.message || "Please try again.",
                })
                return
            }

            const presented = await presentPaymentSheet()

            if (presented.error) {
                if (presented.error.code === "Canceled") return
                showInfoModal({
                    title: "Payment Not Completed",
                    message: presented.error.message || "Please try again.",
                })
                return
            }

            const result = await confirmPurchase({ payment_intent_id }).unwrap()

            showInfoModal({
                title: result?.data?.status === "active" ? "Sponsored Active" : "Waitlisted",
                message: result?.message || "Billboard purchase completed.",
            })
        } catch (error) {
            showInfoModal({
                title: "Unable to Get Sponsored",
                message: error?.data?.message || error?.message || "Please try again.",
            })
        }
    }, [
        business_id,
        billboard,
        billboard_status_label,
        live_special,
        price_label,
        showConfirmModal,
        showInfoModal,
        createIntent,
        initPaymentSheet,
        presentPaymentSheet,
        confirmPurchase,
        refetch_billboard,
    ])

    const onToggleActive = useCallback(async (item) => {
        const needs_credit = !item.is_active && live_special && String(live_special._id) !== String(item._id)

        if (needs_credit && ad_credits < 1) {
            promptBuyCredits()
            return
        }

        const confirmed = await showConfirmModal({
            title: item.is_active ? "Deactivate Special" : "Activate Special",
            message: item.is_active
                ? "This special will be hidden from the Specials feed. The ad credit is not refunded."
                : needs_credit
                    ? "This uses 1 ad credit and the special will go live again if it has not expired."
                    : "This special will become visible again if it has not expired.",
        })
        if (!confirmed) return

        try {
            await toggleActive(item._id).unwrap()
        } catch (error) {
            if (error?.data?.code === "AD_CREDITS_REQUIRED") {
                promptBuyCredits()
                return
            }
            showInfoModal({
                title: "Unable to Update",
                message: error?.data?.message || "Please try again.",
            })
        }
    }, [ad_credits, live_special, promptBuyCredits, showConfirmModal, showInfoModal, toggleActive])

    const onDelete = useCallback(async (item) => {
        const confirmed = await showConfirmModal({
            title: "Delete Special",
            message: "Are you sure you want to delete this special?",
        })
        if (!confirmed) return

        try {
            await deleteSpecial(item._id).unwrap()
            showInfoModal({
                title: "Special Deleted",
                message: "The special has been removed.",
            })
        } catch (error) {
            showInfoModal({
                title: "Unable to Delete",
                message: error?.data?.message || "Please try again.",
            })
        }
    }, [deleteSpecial, showConfirmModal, showInfoModal])

    const is_paying = is_creating_intent || is_confirming

    return {
        values: {
            data: specials,
            business_id,
            billboard,
            billboard_status_label,
            price_label,
            can_claim: !billboard && Boolean(live_special),
            is_owner: Boolean(current_user?._id),
            is_loading: isLoading,
            refreshing: isFetching,
            loading_more: false,
            is_busy: is_toggling || is_deleting || is_paying,
            is_claiming: is_paying,
            empty: isError
                ? {
                    title: "Something Went Wrong",
                    description: "Pull to refresh and try again.",
                }
                : {
                    title: "No Specials Yet",
                    description: "Post your first special for the community.",
                },
        },
        functions: {
            onRefresh,
            onCreate,
            onVerifyCode,
            onClaimBillboard,
            onSpecialPress,
            onEdit,
            onToggleActive,
            onDelete,
        },
    }
}

export default useBusinessSpecialsController
