import { useRoute } from "@react-navigation/native"
import { useFormik } from "formik"
import { useEffect, useMemo } from "react"
import * as Yup from "yup"
import { useModal } from "../../contexts/ModalContext"
import { goBack } from "../../helpers/navigation"
import {
    useCreateServiceMutation,
    useGetServiceByIdQuery,
    useUpdateServiceMutation,
} from "../../redux/apis/Service"

const service_schema = Yup.object({
    name: Yup.string()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name must not exceed 100 characters")
        .required("Name is required"),
    description: Yup.string()
        .min(10, "Description must be at least 10 characters")
        .max(1000, "Description must not exceed 1000 characters")
        .required("Description is required"),
    price: Yup.number()
        .min(0, "Price cannot be negative")
        .typeError("Enter a valid price")
        .required("Price is required"),
})

const empty_initial = {
    name: "",
    description: "",
    price: "",
}

const useCreateServiceController = () => {
    const { params } = useRoute()
    const service_id = params?._id
    const business_id = params?.business_id
    const is_edit = Boolean(service_id)

    const { showInfoModal } = useModal()

    const [create, { isSuccess: is_created, isLoading: is_creating, error: create_error }] = useCreateServiceMutation()
    const [update, { isSuccess: is_updated, isLoading: is_updating, error: update_error }] = useUpdateServiceMutation()

    const {
        data: service_response,
        isLoading: service_loading,
    } = useGetServiceByIdQuery(service_id, { skip: !is_edit })

    const service = service_response?.data

    const initial = useMemo(() => {
        if (!service) return empty_initial
        return {
            name: service.name || "",
            description: service.description || "",
            price: service.price != null ? String(service.price) : "",
        }
    }, [service])

    const formik = useFormik({
        initialValues: initial,
        enableReinitialize: true,
        validationSchema: service_schema,
        onSubmit: async (values) => {
            const payload = {
                name: values.name.trim(),
                description: values.description.trim(),
                price: Number(values.price),
            }

            if (is_edit) {
                update({ id: service_id, body: payload })
                return
            }

            create({
                ...payload,
                business: business_id,
            })
        },
    })

    useEffect(() => {
        if (!is_created && !is_updated) return
        showInfoModal({
            title: is_edit ? "Service Updated" : "Service Added",
            message: is_edit
                ? "Your service has been updated."
                : "Your service is now listed on your business page.",
            onConfirm: () => goBack(),
        })
    }, [is_created, is_updated, is_edit, showInfoModal])

    useEffect(() => {
        const error = create_error || update_error
        if (!error) return
        showInfoModal({
            title: "Unable to Save",
            message: error?.data?.message || "Please try again.",
        })
    }, [create_error, update_error, showInfoModal])

    return {
        values: {
            formik,
            is_edit,
            service_loading,
            is_submitting: is_creating || is_updating,
        },
    }
}

export default useCreateServiceController
