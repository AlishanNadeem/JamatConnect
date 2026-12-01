import { useRoute } from "@react-navigation/native"
import dayjs from "dayjs"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Linking } from "react-native"
import { useDispatch, useSelector } from "react-redux"
import colors from "../../helpers/colors"
import { formatPhone, formatWebsite, getLocationLabel } from "../../helpers/general"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { useModal } from "../../contexts/ModalContext"
import { useDeleteBusinessReviewMutation, useGetBusinessByIdQuery, useGetBusinessReviewsQuery, useGetReviewContextQuery, useRecordBusinessViewMutation } from "../../redux/apis/Business"
import { useGetBusinessServicesQuery } from "../../redux/apis/Service"
import { useGetBusinessSpecialsQuery } from "../../redux/apis/Special"
import { useToggleSavedBusinessMutation } from "../../redux/apis/User"
import { selectIsAuthenticated, selectSavedBusinessIds } from "../../redux/selectors"
import { toggleSavedBusiness } from "../../redux/slices/general.slice"

export const BUSINESS_TABS = ["services", "deals", "reviews", "info"]
const REVIEWS_PAGE_SIZE = 50

const useBusinessDetailsController = () => {

    const { params } = useRoute()
    const id = params?._id
    const dispatch = useDispatch()
    const saved_business_ids = useSelector(selectSavedBusinessIds)
    const is_authenticated = useSelector(selectIsAuthenticated)
    const { showConfirmModal, showInfoModal } = useModal()
    const viewed_id_ref = useRef(null)
    const [toggleSaved] = useToggleSavedBusinessMutation()
    const [recordView] = useRecordBusinessViewMutation()
    const [deleteReview, { isLoading: is_deleting_review }] = useDeleteBusinessReviewMutation()

    const {
        data,
        isLoading,
        isError,
        isSuccess,
    } = useGetBusinessByIdQuery(id, { skip: !id })

    // `tab` param lets other screens open a tab directly (e.g. the owner's "View all reviews").
    const [tab, setTab] = useState(BUSINESS_TABS.includes(params?.tab) ? params.tab : "services")

    useEffect(() => {
        if (BUSINESS_TABS.includes(params?.tab)) setTab(params.tab)
    }, [params?.tab])

    // The endpoint returns only live specials; no page_size returns them all.
    const {
        data: specials_response,
        isLoading: specials_loading,
    } = useGetBusinessSpecialsQuery({ id }, { skip: !id })

    const {
        data: services_response,
        isLoading: services_loading,
    } = useGetBusinessServicesQuery({ id }, { skip: !id })

    const {
        data: reviews_response,
        isLoading: reviews_loading,
    } = useGetBusinessReviewsQuery(
        { id, page: 1, page_size: REVIEWS_PAGE_SIZE },
        { skip: !id },
    )

    const { data: review_context_response } = useGetReviewContextQuery(id, {
        skip: !id || !is_authenticated,
    })

    const business = data?.data ?? {}

    useEffect(() => {
        if (!id || !isSuccess || viewed_id_ref.current === String(id)) return
        viewed_id_ref.current = String(id)
        recordView(id)
    }, [id, isSuccess, recordView])

    const {
        name,
        description,
        category,
        email,
        phone,
        dialing_code,
        website,
        address,
        image_url,
        logo_url,
        verified,
        hours = [],
        review_count = 0,
        average_rating = 0,
    } = business

    const phone_label = formatPhone(dialing_code, phone)
    const website_label = formatWebsite(website)
    const location_label = getLocationLabel({ address })
    const today = dayjs().format("dddd").toLowerCase()
    const today_hours = hours.find((hour) => hour.day === today)

    const website_url = website
        ? (website.startsWith("http") ? website : `https://${website}`)
        : null

    const maps_url = address?.latitude && address?.longitude
        ? `https://maps.google.com/?q=${address.latitude},${address.longitude}`
        : location_label
            ? `https://maps.google.com/?q=${encodeURIComponent(location_label)}`
            : null

    const phone_url = phone
        ? `tel:${`${dialing_code ?? ""}${phone}`.replace(/[^\d+]/g, "")}`
        : null

    const email_url = email ? `mailto:${email}` : null

    const today_status = useMemo(() => {
        if (!today_hours) return null
        if (today_hours.closed) {
            return {
                label: "Closed today",
                subtitle: "Not scheduled to open",
                color: colors.danger,
                background: colors.light_danger,
                icon: "door-closed",
                is_open: false,
            }
        }

        const now = dayjs()
        const [open_hour, open_minute] = today_hours.open.split(":").map(Number)
        const [close_hour, close_minute] = today_hours.close.split(":").map(Number)
        const open_time = now.hour(open_hour).minute(open_minute).second(0)
        const close_time = now.hour(close_hour).minute(close_minute).second(0)
        const is_open = now.isAfter(open_time) && now.isBefore(close_time)

        return {
            label: is_open ? "Open now" : "Closed now",
            subtitle: is_open
                ? `Closes at ${today_hours.close}`
                : `Opens at ${today_hours.open}`,
            color: is_open ? colors.success : colors.danger,
            background: is_open ? colors.light_success : colors.light_danger,
            icon: is_open ? "door-open" : "door-closed",
            is_open,
        }
    }, [today_hours])

    const contact_items = useMemo(() => [
        location_label && { icon: "map-pin", title: "Address", label: location_label, url: maps_url },
        phone_label && { icon: "phone", title: "Phone", label: phone_label, url: phone_url },
        email && { icon: "mail", title: "Email", label: email, url: email_url },
        website_label && { icon: "globe", title: "Website", label: website_label, url: website_url },
    ].filter(Boolean), [email, email_url, location_label, maps_url, phone_label, phone_url, website_label, website_url])

    const onOpenLink = useCallback((url) => {
        if (!url) return
        Linking.openURL(url)
    }, [])

    const rating_average = Number(average_rating || 0).toFixed(1)
    const specials = Array.isArray(specials_response?.data) ? specials_response.data : []
    const services = Array.isArray(services_response?.data) ? services_response.data : []
    const reviews = Array.isArray(reviews_response?.data) ? reviews_response.data : []
    const review_context = review_context_response?.data ?? {}
    const has_my_review = Boolean(review_context.my_review)
    const can_leave_review = Boolean(review_context.can_review) && !has_my_review
    const my_review_id = review_context.my_review?.id || null

    const onSpecialPress = useCallback((special) => {
        if (!special?._id) return
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(special._id) })
    }, [])

    const onLeaveReview = useCallback(() => {
        if (!id || !can_leave_review) return
        navigate(ROUTES.WRITE_REVIEW, { _id: String(id) })
    }, [can_leave_review, id])

    const onDeleteReview = useCallback(async () => {
        if (!id || !has_my_review || is_deleting_review) return

        const confirmed = await showConfirmModal({
            title: "Delete Review",
            message: "Are you sure you want to delete your review? You can leave a new one afterward.",
        })

        if (!confirmed) return

        try {
            await deleteReview(id).unwrap()
            showInfoModal({
                title: "Review Deleted",
                message: "Your review has been removed.",
            })
        } catch (_) {
            // Global API error toast handles failures.
        }
    }, [deleteReview, has_my_review, id, is_deleting_review, showConfirmModal, showInfoModal])

    const saved = saved_business_ids.includes(String(id))

    const onToggleSave = useCallback(() => {
        if (!id) return
        const business_id = String(id)
        dispatch(toggleSavedBusiness(business_id))
        toggleSaved(business_id).unwrap().catch(() => {
            dispatch(toggleSavedBusiness(business_id))
        })
    }, [dispatch, id, toggleSaved])

    return {
        values: {
            name,
            description,
            category,
            image_url,
            logo_url,
            verified,
            hours,
            today,
            today_status,
            contact_items,
            tab,
            specials,
            specials_loading,
            services,
            services_loading,
            reviews,
            reviews_loading,
            review_count: Number(review_count || 0),
            rating_average,
            can_leave_review,
            has_my_review,
            my_review_id,
            is_deleting_review,
            saved,
            is_loading: isLoading,
            is_error: isError || !id,
        },
        functions: {
            onOpenLink,
            onTabChange: setTab,
            onSpecialPress,
            onLeaveReview,
            onDeleteReview,
            onToggleSave,
        },
    }
}

export default useBusinessDetailsController
