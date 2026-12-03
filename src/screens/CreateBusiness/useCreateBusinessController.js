import { useNavigation, useRoute } from "@react-navigation/native"
import { setIn, useFormik } from "formik"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSelector } from "react-redux"
import * as Yup from "yup"
import { useModal } from "../../contexts/ModalContext"
import { BUSINESS_DAYS } from "../../helpers/data"
import { convertToFormData } from "../../helpers/general"
import { getCountryCodeByName, getStateCodeByName } from "../../helpers/location"
import { goBack } from "../../helpers/navigation"
import useImagePicker from "../../hooks/useImagePicker"
import useToggle from "../../hooks/useToggle"
import {
    useCreateBusinessMutation,
    useGetBusinessByIdQuery,
    useUpdateBusinessMutation,
} from "../../redux/apis/Business"
import { useGetBusinessCategoriesQuery } from "../../redux/apis/BusinessCategory"
import { useCreateServiceMutation } from "../../redux/apis/Service"
import { selectUser } from "../../redux/selectors"
import { hasValidCoordinates } from "../../services/places"

export const FORM_STEPS = [
    {
        key: "basic",
        title: "Basic Information",
        subtitle: "Upload media and tell us about your business",
    },
    {
        key: "contact",
        title: "Contact",
        subtitle: "Phone, email, and website",
    },
    {
        key: "address",
        title: "Address",
        subtitle: "Where your business is located",
    },
    {
        key: "hours",
        title: "Hours",
        subtitle: "Set your weekly schedule",
    },
    {
        key: "services",
        title: "Services",
        subtitle: "Optional — add what you offer",
    },
]

const hasFileValue = (value) =>
    Boolean(value?.uri || (typeof value === "string" && value))

const logo_schema = Yup.mixed()
    .required("Logo is required")
    .test("file", "Please upload a logo", hasFileValue)

const image_schema = Yup.mixed()
    .required("Cover image is required")
    .test("file", "Please upload a cover image", hasFileValue)

const STEP_FIELDS = [
    ["logo", "image", "name", "description", "category"],
    ["email", "country_code", "dialing_code", "phone", "website"],
    ["address"],
    ["hours"],
    ["services"],
]

const pickStepValues = (values, step_index) => {
    const picked = {}
    for (const key of STEP_FIELDS[step_index]) {
        picked[key] = values?.[key]
    }
    return picked
}

const step_schemas = [
    Yup.object({
        logo: logo_schema,
        image: image_schema,
        name: Yup.string()
            .min(2, "Name must be at least 2 characters")
            .max(100, "Name must not exceed 100 characters")
            .required("Business name is required"),
        description: Yup.string()
            .min(10, "Description must be at least 10 characters")
            .required("Description is required"),
        category: Yup.object({
            id: Yup.string().required("Category is required"),
            name: Yup.string(),
        }).nullable().required("Category is required"),
    }),
    Yup.object({
        email: Yup.string()
            .transform((value) => value || null)
            .email("Invalid email format")
            .nullable(),
        country_code: Yup.string()
            .required("Country code is required"),
        dialing_code: Yup.string()
            .required("Dialing code is required"),
        phone: Yup.string()
            .matches(/^[0-9+\-\s()]*$/, "Invalid phone number format")
            .min(10, "Phone number must be at least 10 digits")
            .required("Phone number is required"),
        website: Yup.string()
            .transform((value) => {
                const trimmed = typeof value === "string" ? value.trim() : value
                if (!trimmed) return null
                if (/^https?:\/\//i.test(trimmed)) return trimmed
                return `https://${trimmed}`
            })
            // Keep this linear. Yup's built-in URL regex can overflow the Hermes
            // stack and kill the app when Continue validates this step.
            .test("url", "Invalid website URL", (value) => {
                if (!value) return true
                return /^https?:\/\/\S+$/i.test(value)
            })
            .nullable(),
    }),
    Yup.object({
        address: Yup.object().shape({
            formatted: Yup.string().required("Street address is required"),
            country: Yup.string().required("Country is required"),
            state: Yup.string().required("State is required"),
            city: Yup.string().required("City is required"),
            latitude: Yup.number()
                .required("Select an address from the search results")
                .test(
                    "valid-coords",
                    "Select an address from the search results",
                    function validateCoords(value) {
                        return hasValidCoordinates(value, this.parent.longitude)
                    },
                ),
            longitude: Yup.number().required("Select an address from the search results"),
        }),
    }),
    Yup.object({
        hours: Yup.array(),
    }),
    Yup.object({
        services: Yup.array().default([]),
    }),
]

const createDefaultHours = () => BUSINESS_DAYS.map((day) => ({
    day,
    open: new Date(2024, 0, 1, 9, 0),
    close: new Date(2024, 0, 1, 21, 0),
    closed: false,
}))

const EMPTY_ADDRESS = {
    formatted: "",
    country: "",
    country_code: "",
    state: "",
    state_code: "",
    city: "",
    latitude: 0,
    longitude: 0,
    place_id: null,
}

const parseTime = (value) => {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value

    if (!value || typeof value !== "string") {
        return new Date(2024, 0, 1, 9, 0)
    }

    const [hours, minutes] = value.split(":").map(Number)

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
        return new Date(2024, 0, 1, 9, 0)
    }

    return new Date(2024, 0, 1, hours, minutes)
}

const mapHoursFromBusiness = (hours = []) => {
    const by_day = Object.fromEntries(
        (Array.isArray(hours) ? hours : []).map((hour) => [hour.day, hour]),
    )

    return BUSINESS_DAYS.map((day) => {
        const existing = by_day[day]

        if (!existing) {
            return {
                day,
                open: new Date(2024, 0, 1, 9, 0),
                close: new Date(2024, 0, 1, 21, 0),
                closed: false,
            }
        }

        return {
            day,
            open: parseTime(existing.open),
            close: parseTime(existing.close),
            closed: Boolean(existing.closed),
        }
    })
}

const formatTime = (value) => {
    if (!value) return ""
    const date = new Date(value)
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")
    return `${hours}:${minutes}`
}

const applyValidationErrors = (formik, error) => {
    if (!error?.inner?.length) return

    let errors = { ...formik.errors }
    let touched = { ...formik.touched }

    error.inner.forEach(({ path, message }) => {
        errors = setIn(errors, path, message)
        touched = setIn(touched, path, true)
        // Nested object fields (e.g. category.id) also need the parent marked
        // so screens that check formik.touched.category still show errors.
        // Do not overwrite an existing nested touched object with a boolean —
        // that breaks address.* error display on later steps.
        if (path?.includes(".")) {
            const parent = path.split(".")[0]
            if (typeof touched[parent] !== "object" || touched[parent] === null) {
                touched = setIn(touched, parent, true)
            }
        }
    })

    formik.setErrors(errors)
    // Do not re-validate: Formik has no validationSchema, so shouldValidate=true
    // would clear the Yup errors we just applied.
    formik.setTouched(touched, false)
}

const clearFieldError = (formik, field) => {
    if (!formik.errors?.[field]) return
    const next_errors = { ...formik.errors }
    delete next_errors[field]
    formik.setErrors(next_errors)
}

// Survives a screen remount (navigation/param updates) so the wizard can
// restore answers instead of dropping the user on a blank first step.
let create_business_draft = null

const ADDRESS_PICK_ERROR_FIELDS = [
    "formatted",
    "country",
    "state",
    "city",
    "latitude",
    "longitude",
]

const buildCreateInitialValues = (user) => ({
    name: "",
    description: "",
    category: null,
    email: user?.email || "",
    country_code: user?.country_code || "US",
    dialing_code: user?.dialing_code || "+1",
    phone: user?.phone || "",
    website: "",
    address: { ...EMPTY_ADDRESS },
    logo: null,
    image: null,
    hours: createDefaultHours(),
    services: [],
})

const buildEditInitialValues = (business) => {
    const country_name = business.address?.country || ""
    const state_name = business.address?.state || ""
    const country_code = getCountryCodeByName(country_name)
    // Keep a usable code even when the stored state name doesn't match CSC,
    // so Address step can show the existing value without loading all cities.
    const state_code = getStateCodeByName(country_code, state_name) || state_name

    const logo_url = business.logo_url || business.logo
    const image_url = business.image_url || business.image

    return {
        name: business.name || "",
        description: business.description || "",
        category: business.category?._id
            ? {
                id: String(business.category._id),
                name: business.category.name || "",
            }
            : null,
        email: business.email || "",
        country_code: business.country_code || "US",
        dialing_code: business.dialing_code || "+1",
        phone: business.phone || "",
        website: business.website || "",
        address: {
            formatted: business.address?.formatted || "",
            country: country_name,
            country_code,
            state: state_name,
            state_code,
            city: business.address?.city || "",
            latitude: business.address?.latitude ?? 0,
            longitude: business.address?.longitude ?? 0,
            place_id: null,
        },
        logo: logo_url ? { uri: logo_url } : null,
        image: image_url ? { uri: image_url } : null,
        hours: mapHoursFromBusiness(business.hours),
        services: [],
    }
}

const useCreateBusinessController = () => {

    const navigation = useNavigation()
    const { params } = useRoute()
    const business_id = params?._id
    const is_edit = Boolean(business_id)
    const picked_address = params?.picked_address

    const user = useSelector(selectUser)
    const { showInfoModal } = useModal()

    const { value: image_modal, open: openImageModal, close: closeImageModal } = useToggle()

    const image_field_ref = useRef(null)
    const hydrated_business_id_ref = useRef(null)
    const saved_draft = !is_edit ? create_business_draft : null
    const [current_step, setCurrentStep] = useState(() => saved_draft?.step ?? 0)

    const [create, { isLoading: is_creating }] = useCreateBusinessMutation()
    const [update, { isLoading: is_updating }] = useUpdateBusinessMutation()
    const [createService, { isLoading: is_creating_services }] = useCreateServiceMutation()

    const {
        data: business_response,
        isLoading: business_loading,
    } = useGetBusinessByIdQuery(business_id, { skip: !is_edit })

    const business = business_response?.data

    const {
        data: categories_response,
        isLoading: categories_loading,
    } = useGetBusinessCategoriesQuery()

    const categories = categories_response?.data ?? []

    // Seed once from the signed-in user. Do NOT tie this to the whole `user`
    // object identity — Redux replacements were reinitializing Formik and
    // wiping logo/image/name mid-flow.
    const create_initial = useMemo(
        () => buildCreateInitialValues(user),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
            user?.email,
            user?.country_code,
            user?.dialing_code,
            user?.phone,
        ],
    )

    const formik = useFormik({
        initialValues: saved_draft?.values ?? create_initial,
        // Never auto-reinitialize. Create keeps user edits; edit is hydrated once below.
        enableReinitialize: false,
        onSubmit: () => {},
    })

    const values_ref = useRef(formik.values)
    values_ref.current = formik.values
    const formik_ref = useRef(formik)
    formik_ref.current = formik
    const step_ref = useRef(current_step)
    step_ref.current = current_step

    if (!is_edit && formik.values?.name) {
        create_business_draft = {
            values: formik.values,
            step: current_step,
        }
    }

    // Hydrate edit form once when business payload arrives.
    useEffect(() => {
        if (!is_edit || !business?._id) return
        if (hydrated_business_id_ref.current === String(business._id)) return

        hydrated_business_id_ref.current = String(business._id)
        formik_ref.current.setValues(buildEditInitialValues(business), false)
        formik_ref.current.setErrors({})
        formik_ref.current.setTouched({}, false)
    }, [business, is_edit])

    // If create_initial contact defaults arrive after first paint (user loaded late),
    // fill only still-empty contact fields — never replace the whole form.
    useEffect(() => {
        if (is_edit) return

        formik_ref.current.setFormikState((state) => {
            const current = state.values || {}
            const patch = {}

            if (!current.email && create_initial.email) patch.email = create_initial.email
            if (!current.phone && create_initial.phone) patch.phone = create_initial.phone
            if (
                (current.country_code === "US" || !current.country_code)
                && create_initial.country_code
                && create_initial.country_code !== current.country_code
            ) {
                patch.country_code = create_initial.country_code
            }
            if (
                (current.dialing_code === "+1" || !current.dialing_code)
                && create_initial.dialing_code
                && create_initial.dialing_code !== current.dialing_code
            ) {
                patch.dialing_code = create_initial.dialing_code
            }

            if (!Object.keys(patch).length) return state

            return {
                ...state,
                values: { ...current, ...patch },
            }
        })
    }, [create_initial, is_edit])

    useEffect(() => {
        if (!picked_address) return

        const current = values_ref.current.address || {}
        const next_address = {
            ...EMPTY_ADDRESS,
            ...current,
            formatted: picked_address.formatted || current.formatted || "",
            country: picked_address.country || current.country || "",
            country_code: picked_address.country_code || current.country_code || "",
            state: picked_address.state || current.state || "",
            state_code: picked_address.state_code || current.state_code || "",
            city: picked_address.city || current.city || "",
            latitude: picked_address.latitude ?? current.latitude ?? 0,
            longitude: picked_address.longitude ?? current.longitude ?? 0,
            place_id: picked_address.place_id ?? current.place_id ?? null,
        }

        navigation.setParams({ picked_address: undefined })
        setCurrentStep(2)

        const active = formik_ref.current
        active.setFieldValue("address", next_address, false)

        const address_errors = active.errors.address
        if (address_errors && typeof address_errors === "object") {
            const next_address_errors = { ...address_errors }
            ADDRESS_PICK_ERROR_FIELDS.forEach((field) => {
                delete next_address_errors[field]
            })
            active.setErrors({
                ...active.errors,
                address: Object.keys(next_address_errors).length
                    ? next_address_errors
                    : undefined,
            })
        }

        active.setTouched(
            {
                ...active.touched,
                address: {
                    ...(typeof active.touched.address === "object" ? active.touched.address : {}),
                    formatted: true,
                    country: true,
                    state: true,
                    city: true,
                    latitude: true,
                    longitude: true,
                },
            },
            false,
        )
    }, [navigation, picked_address])

    const submitBusiness = useCallback(async (values) => {
        const website = typeof values.website === "string" ? values.website.trim() : values.website
        const normalized_website = website
            ? (/^https?:\/\//i.test(website) ? website : `https://${website}`)
            : undefined

        const address = {
            formatted: values.address.formatted,
            country: values.address.country,
            state: values.address.state,
            city: values.address.city,
            latitude: Number(values.address.latitude),
            longitude: Number(values.address.longitude),
        }

        const hours = values.hours.map(({ day, open, close, closed }) => ({
            day,
            open: closed ? "" : formatTime(open),
            close: closed ? "" : formatTime(close),
            closed: Boolean(closed),
        }))

        // Send nested objects as JSON strings so multipart + Joi jsonField parse reliably.
        const payload_values = {
            name: values.name,
            description: values.description,
            category: values.category?.id,
            email: values.email || undefined,
            phone: values.phone,
            country_code: values.country_code,
            dialing_code: values.dialing_code,
            website: normalized_website,
            address: JSON.stringify(address),
            hours: JSON.stringify(hours),
        }

        if (!is_edit || values.logo?.type || values.logo?.uri?.startsWith("file:") || values.logo?.uri?.startsWith("content:")) {
            payload_values.logo = values.logo
        }

        if (!is_edit || values.image?.type || values.image?.uri?.startsWith("file:") || values.image?.uri?.startsWith("content:")) {
            payload_values.image = values.image
        }

        if (!is_edit && (!hasFileValue(values.logo) || !hasFileValue(values.image))) {
            setCurrentStep(0)
            showInfoModal({
                title: "Almost there",
                message: "Business logo and cover image are required.",
            })
            return
        }

        const draft_services = Array.isArray(values.services) ? values.services : []

        try {
            const payload = convertToFormData(payload_values)
            const response = is_edit
                ? await update({ id: business_id, body: payload }).unwrap()
                : await create(payload).unwrap()

            const saved_business_id = response?.data?._id || business_id
            let services_failed = 0

            if (saved_business_id && draft_services.length) {
                for (const service of draft_services) {
                    try {
                        await createService({
                            business: saved_business_id,
                            name: service.name,
                            description: service.description,
                            price: Number(service.price),
                        }).unwrap()
                    } catch {
                        services_failed += 1
                    }
                }
            }

            const services_note = !draft_services.length
                ? ""
                : services_failed === 0
                    ? " Services were saved too."
                    : services_failed === draft_services.length
                        ? " Business saved, but services could not be added. You can add them later."
                        : ` Business saved. ${draft_services.length - services_failed} service(s) added; some could not be saved.`

            if (!is_edit) create_business_draft = null

            showInfoModal({
                title: "Thank You!",
                message: (is_edit
                    ? "Your business has been updated successfully."
                    : "Your business has been submitted successfully.") + services_note,
                onConfirm: goBack,
            })
        } catch (error) {
            const validation_errors = Array.isArray(error?.data?.errors)
                ? error.data.errors.filter(Boolean).join("\n")
                : ""
            showInfoModal({
                title: "Unable to Save",
                message: validation_errors || error?.data?.message || "Please try again.",
            })
        }
    }, [business_id, create, createService, is_edit, showInfoModal, update])

    const { openCamera, openGallery } = useImagePicker({
        onImageSelected: (selected) => {
            const field = image_field_ref.current
            if (!field || !selected) return

            const active = formik_ref.current
            active.setFieldValue(field, selected, false)
            active.setFieldTouched(field, true, false)
            clearFieldError(active, field)
        },
    })

    const onOpenImagePicker = useCallback((field) => {
        image_field_ref.current = field
        openImageModal()
    }, [openImageModal])

    const onUpdateHour = useCallback((index, key, value) => {
        formik_ref.current.setFieldValue(`hours[${index}].${key}`, value, false)
    }, [])

    const onAddService = useCallback((service) => {
        const current = Array.isArray(values_ref.current.services)
            ? values_ref.current.services
            : []
        formik_ref.current.setFieldValue("services", [...current, service], false)
    }, [])

    const onRemoveService = useCallback((index) => {
        const current = Array.isArray(values_ref.current.services)
            ? values_ref.current.services
            : []
        formik_ref.current.setFieldValue(
            "services",
            current.filter((_, item_index) => item_index !== index),
            false,
        )
    }, [])

    const validateCurrentStep = useCallback(async () => {
        try {
            await step_schemas[current_step].validate(
                pickStepValues(values_ref.current, current_step),
                { abortEarly: false },
            )
            return true
        } catch (error) {
            applyValidationErrors(formik_ref.current, error)
            return false
        }
    }, [current_step])

    const validateAllSteps = useCallback(async (values) => {
        for (let step_index = 0; step_index < step_schemas.length; step_index += 1) {
            try {
                await step_schemas[step_index].validate(
                    pickStepValues(values, step_index),
                    { abortEarly: false },
                )
            } catch (error) {
                applyValidationErrors(formik_ref.current, error)
                setCurrentStep(step_index)
                const first_error = error?.inner?.[0]?.message || error?.message
                showInfoModal({
                    title: "Almost there",
                    message: first_error
                        ? `${first_error}`
                        : "Please fix the highlighted fields before submitting.",
                })
                return false
            }
        }

        return true
    }, [showInfoModal])

    const onNext = useCallback(async () => {
        try {
            const is_valid = await validateCurrentStep()
            if (!is_valid) return

            setCurrentStep((step) => Math.min(step + 1, FORM_STEPS.length - 1))
        } catch (error) {
            showInfoModal({
                title: "Unable to Continue",
                message: error?.message || "Please check this step and try again.",
            })
        }
    }, [showInfoModal, validateCurrentStep])

    const onBack = useCallback(() => {
        setCurrentStep((step) => Math.max(step - 1, 0))
    }, [])

    const onSubmitPress = useCallback(async () => {
        const snapshot = values_ref.current
        const step = step_ref.current
        if (!is_edit && snapshot?.name) {
            create_business_draft = { values: snapshot, step }
        }

        const drafted = !is_edit ? create_business_draft?.values : null
        const lost_answers = Boolean(
            drafted?.name && !snapshot?.name,
        )
        const values = lost_answers ? drafted : snapshot

        const is_valid = await validateAllSteps(values)
        if (!is_valid) {
            if (lost_answers || (snapshot?.name && !values_ref.current?.name)) {
                formik_ref.current.setValues(values, false)
                setCurrentStep(step)
            }
            return
        }

        await submitBusiness(values)
    }, [is_edit, submitBusiness, validateAllSteps])

    const is_first_step = current_step === 0
    const is_last_step = current_step === FORM_STEPS.length - 1

    return {
        values: {
            formik,
            is_edit,
            is_loading: is_creating || is_updating || is_creating_services,
            business_loading: is_edit && business_loading,
            image_modal,
            categories,
            categories_loading,
            current_step,
            step: FORM_STEPS[current_step],
            total_steps: FORM_STEPS.length,
            is_first_step,
            is_last_step,
        },
        functions: {
            closeImageModal,
            onOpenImagePicker,
            openCamera,
            openGallery,
            onUpdateHour,
            onAddService,
            onRemoveService,
            onNext,
            onBack,
            onSubmitPress,
        },
    }
}

export default useCreateBusinessController
