import { useRoute } from "@react-navigation/native"
import { useStripe } from "@stripe/stripe-react-native"
import { useCallback, useMemo } from "react"
import { STRIPE_PUBLISHABLE_KEY } from "../../config/env"
import { useModal } from "../../contexts/ModalContext"
import { formatDate } from "../../helpers/date"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import {
    useConfirmBillboardPurchaseMutation,
    useCreateBillboardPurchaseIntentMutation,
    useGetMyBillboardQuery,
} from "../../redux/apis/Billboard"
import { useGetMySpecialsQuery } from "../../redux/apis/Special"

const SLOT_LIMIT = 5

const formatMoney = (cents) => {
    const amount = ((Number(cents) || 0) / 100).toFixed(2)
    return `$${amount}`
}

const isLiveSpecial = (item) => {
    if (!item?.is_active || item.is_expired) return false
    if (!item.expires_at) return true
    return new Date(item.expires_at).getTime() > Date.now()
}

const useBusinessBillboardController = () => {
    const { params } = useRoute()
    const business_id = params?._id
    const { showConfirmModal, showInfoModal } = useModal()
    const { initPaymentSheet, presentPaymentSheet } = useStripe()

    const {
        data: billboard_response,
        isLoading: billboard_loading,
    } = useGetMyBillboardQuery(
        { business: business_id },
        { skip: !business_id },
    )

    const {
        data: specials_response,
        isLoading: specials_loading,
    } = useGetMySpecialsQuery(
        { business: business_id },
        { skip: !business_id },
    )

    const [createIntent, { isLoading: is_creating_intent }] = useCreateBillboardPurchaseIntentMutation()
    const [confirmPurchase, { isLoading: is_confirming }] = useConfirmBillboardPurchaseMutation()

    const billboard = billboard_response?.data ?? null
    const availability = billboard_response?.availability
    const active_limit = availability?.active_limit || SLOT_LIMIT
    const active_count = Math.min(availability?.active_count ?? 0, active_limit)
    const open_slots = availability?.open_slots ?? Math.max(0, active_limit - active_count)
    const duration_days = availability?.duration_days || 30
    const price_label = formatMoney(billboard_response?.pricing?.monthly_price_cents ?? 4716)

    const live_special = useMemo(() => {
        const specials = specials_response?.data ?? []
        return specials.find(isLiveSpecial) || null
    }, [specials_response])

    const is_live = billboard?.status === "active"
    const is_waitlisted = billboard?.status === "waitlisted"
    const has_slot = is_live || is_waitlisted

    const slots = useMemo(() => {
        const taken_by_others = is_live ? Math.max(0, active_count - 1) : active_count
        return Array.from({ length: active_limit }, (_, index) => {
            if (index < taken_by_others) return "taken"
            if (is_live && index === taken_by_others) return "mine"
            return "free"
        })
    }, [active_count, active_limit, is_live])

    const status_title = is_live
        ? "You're live"
        : is_waitlisted
            ? `You're on the waitlist${billboard.waitlist_position ? ` · #${billboard.waitlist_position}` : ""}`
            : open_slots > 0
                ? `${active_count} of ${active_limit} slots live, ${open_slots} available now`
                : `All ${active_limit} slots are full`

    const status_copy = is_live
        ? `Live until ${formatDate(billboard.ends_at) || "the end of this term"}. Then you go to the back of the waitlist and the next business takes the slot.`
        : is_waitlisted
            ? "A slot will open when a live billboard ends. You are not charged again."
            : open_slots > 0
                ? `Up to ${active_limit} businesses share the billboard. An open slot is ready for this business.`
                : "Payment still goes through. You join the waitlist and go live when a slot opens."

    const onPostSpecial = useCallback(() => {
        if (!business_id) return
        navigate(ROUTES.BUSINESS_SPECIALS, { _id: business_id })
    }, [business_id])

    const onGoLive = useCallback(async () => {
        if (!business_id) return

        if (has_slot) return

        if (!live_special) {
            showInfoModal({
                title: "No Live Special",
                message: "Post an active special first. The billboard uses that special.",
                button_text: "Post a special",
                onConfirm: onPostSpecial,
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
            title: open_slots > 0 ? "Go Live" : "Join the Waitlist",
            message: open_slots > 0
                ? `"${live_special.title}" will show on Home and Specials for ${price_label} for ${duration_days} days. A slot is open now.`
                : `All ${active_limit} slots are taken. After you pay ${price_label}, "${live_special.title}" joins the waitlist and goes live when a slot opens.`,
        })
        if (!confirmed) return

        try {
            const intent = await createIntent({
                business: business_id,
                special: live_special._id,
            }).unwrap()

            if (intent?.data?.already_paid) {
                showInfoModal({
                    title: intent?.data?.slot?.status === "active" ? "You're Live" : "On the Waitlist",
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
                title: result?.data?.status === "active" ? "You're Live" : "On the Waitlist",
                message: result?.message || "Billboard purchase completed.",
            })
        } catch (error) {
            showInfoModal({
                title: "Unable to Get Sponsored",
                message: error?.data?.message || error?.message || "Please try again.",
            })
        }
    }, [
        active_limit,
        business_id,
        confirmPurchase,
        createIntent,
        duration_days,
        has_slot,
        initPaymentSheet,
        live_special,
        onPostSpecial,
        open_slots,
        presentPaymentSheet,
        price_label,
        showConfirmModal,
        showInfoModal,
    ])

    const button_label = is_live
        ? "Live"
        : is_waitlisted
            ? "On the waitlist"
            : !live_special
                ? "Post a special first"
                : open_slots > 0
                    ? `Go live for ${price_label}`
                    : `Join waitlist for ${price_label}`

    return {
        values: {
            slots,
            status_title,
            status_copy,
            price_label,
            duration_days,
            live_special,
            has_slot,
            button_label,
            is_loading: billboard_loading || specials_loading,
            is_paying: is_creating_intent || is_confirming,
        },
        functions: {
            onGoLive,
            onPostSpecial,
        },
    }
}

export default useBusinessBillboardController
