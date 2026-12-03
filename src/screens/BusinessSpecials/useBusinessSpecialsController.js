import { useRoute } from "@react-navigation/native"
import { useCallback, useMemo } from "react"
import { useSelector } from "react-redux"
import { useModal } from "../../contexts/ModalContext"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { useGetAdCreditBalanceQuery } from "../../redux/apis/AdCredit"
import {
    useDeleteSpecialMutation,
    useGetMySpecialsQuery,
    useToggleSpecialActiveMutation,
} from "../../redux/apis/Special"
import { selectUser } from "../../redux/selectors"

const useBusinessSpecialsController = () => {
    const { params } = useRoute()
    const business_id = params?._id
    const current_user = useSelector(selectUser)
    const { showConfirmModal, showInfoModal } = useModal()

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
        data: credit_response,
        refetch: refetch_credits,
    } = useGetAdCreditBalanceQuery()

    const ad_credits = credit_response?.data?.ad_credits ?? 0

    const [toggleActive, { isLoading: is_toggling }] = useToggleSpecialActiveMutation()
    const [deleteSpecial, { isLoading: is_deleting }] = useDeleteSpecialMutation()

    const specials = data?.data ?? []

    const live_special = useMemo(() => {
        const now = Date.now()
        return specials.find((item) => (
            item.is_active
            && !item.is_expired
            && (!item.expires_at || new Date(item.expires_at).getTime() > now)
        )) || null
    }, [specials])

    const onRefresh = useCallback(() => {
        refetch()
        refetch_credits()
    }, [refetch, refetch_credits])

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

    const onSpecialPress = useCallback((item) => {
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(item._id) })
    }, [])

    const onEdit = useCallback((item) => {
        navigate(ROUTES.CREATE_SPECIAL, { _id: String(item._id), business_id })
    }, [business_id])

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

    return {
        values: {
            data: specials,
            business_id,
            is_owner: Boolean(current_user?._id),
            is_loading: isLoading,
            refreshing: isFetching,
            loading_more: false,
            is_busy: is_toggling || is_deleting,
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
            onSpecialPress,
            onEdit,
            onToggleActive,
            onDelete,
        },
    }
}

export default useBusinessSpecialsController
