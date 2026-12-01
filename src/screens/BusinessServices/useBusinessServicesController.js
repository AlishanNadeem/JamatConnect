import { useRoute } from "@react-navigation/native"
import { useCallback, useMemo } from "react"
import { useModal } from "../../contexts/ModalContext"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import {
    useDeleteServiceMutation,
    useGetMyServicesQuery,
    useToggleServiceActiveMutation,
} from "../../redux/apis/Service"

const useBusinessServicesController = () => {
    const { params } = useRoute()
    const business_id = params?._id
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
    } = useGetMyServicesQuery(query_params, { skip: !business_id })

    const [toggleActive, { isLoading: is_toggling }] = useToggleServiceActiveMutation()
    const [deleteService, { isLoading: is_deleting }] = useDeleteServiceMutation()

    const services = data?.data ?? []

    const onRefresh = useCallback(() => {
        refetch()
    }, [refetch])

    const onCreate = useCallback(() => {
        navigate(ROUTES.CREATE_SERVICE, { business_id })
    }, [business_id])

    const onEdit = useCallback((item) => {
        navigate(ROUTES.CREATE_SERVICE, { _id: String(item._id), business_id })
    }, [business_id])

    const onToggleActive = useCallback(async (item) => {
        const confirmed = await showConfirmModal({
            title: item.is_active ? "Deactivate Service" : "Activate Service",
            message: item.is_active
                ? "This service will be hidden from your public business page."
                : "This service will become visible on your public business page.",
        })
        if (!confirmed) return

        try {
            await toggleActive(item._id).unwrap()
        } catch (error) {
            showInfoModal({
                title: "Unable to Update",
                message: error?.data?.message || "Please try again.",
            })
        }
    }, [showConfirmModal, showInfoModal, toggleActive])

    const onDelete = useCallback(async (item) => {
        const confirmed = await showConfirmModal({
            title: "Delete Service",
            message: "Are you sure you want to delete this service?",
        })
        if (!confirmed) return

        try {
            await deleteService(item._id).unwrap()
            showInfoModal({
                title: "Service Deleted",
                message: "The service has been removed.",
            })
        } catch (error) {
            showInfoModal({
                title: "Unable to Delete",
                message: error?.data?.message || "Please try again.",
            })
        }
    }, [deleteService, showConfirmModal, showInfoModal])

    return {
        values: {
            data: services,
            business_id,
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
                    title: "No Services Yet",
                    description: "Add your first service for customers to see.",
                },
        },
        functions: {
            onRefresh,
            onCreate,
            onEdit,
            onToggleActive,
            onDelete,
        },
    }
}

export default useBusinessServicesController
