import { useRoute } from "@react-navigation/native"
import { useCallback, useEffect, useState } from "react"
import { Linking } from "react-native"
import { useDispatch, useSelector } from "react-redux"
import { useModal } from "../../contexts/ModalContext"
import { getLocationLabel, getOptionLabel } from "../../helpers/general"
import { goBack, navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import useResume from "../../hooks/useResume"
import {
    useApplyJobMutation,
    useCloseJobMutation,
    useDeleteJobMutation,
    useGetApplicationResumeLinkMutation,
    useGetJobApplicationsQuery,
    useGetJobByIdQuery,
} from "../../redux/apis/Job"
import { useToggleSavedJobMutation } from "../../redux/apis/User"
import { selectEmploymentTypes, selectSavedJobIds, selectUser, selectWorkplaceTypes } from "../../redux/selectors"
import { toggleSavedJob } from "../../redux/slices/general.slice"

const MESSAGE_MAX_LENGTH = 1000

const mapApplicant = (application) => {

    const applicant = application.applicant || {}
    const message = typeof application.message === "string" ? application.message.trim() : ""

    return {
        _id: application._id,
        name: applicant.name || "Applicant",
        email: applicant.email,
        phone: applicant.phone,
        dialing_code: applicant.dialing_code,
        image_url: applicant.image_url,
        date: application.createdAt,
        has_resume: Boolean(application.resume),
        message: message || null,
    }

}

const useJobDetailsController = () => {

    const { params } = useRoute()
    const id = params?._id
    const dispatch = useDispatch()
    const current_user = useSelector(selectUser)
    const employment_types = useSelector(selectEmploymentTypes)
    const workplace_types = useSelector(selectWorkplaceTypes)
    const saved_job_ids = useSelector(selectSavedJobIds)
    const [toggleSaved] = useToggleSavedJobMutation()
    const { showInfoModal, showConfirmModal } = useModal()

    const { data, isLoading: is_loading, isError } = useGetJobByIdQuery(
        { id, show_similar_jobs: true },
        { skip: !id },
    )

    const [applyJob, { isSuccess: is_applied, isLoading: is_applying }] = useApplyJobMutation()
    const [closeJob, { isSuccess: is_closed, isLoading: is_closing, data: close_data }] = useCloseJobMutation()
    const [deleteJob, { isSuccess: is_deleted, isLoading: is_deleting }] = useDeleteJobMutation()
    const [getResumeLink] = useGetApplicationResumeLinkMutation()
    const { values: resume_values, functions: resume_functions } = useResume()
    const [message, setMessage] = useState("")

    const job = data?.data
    const business = job?.business
    const business_owner_id = business?.user?._id ?? business?.user
    const is_mine = Boolean(current_user?._id && business_owner_id)
        && String(business_owner_id) === String(current_user._id)

    const { data: applications_data } = useGetJobApplicationsQuery(id, {
        skip: !id || !is_mine,
    })

    const applicants = (applications_data?.data ?? []).map(mapApplicant)
    const similar_jobs = is_mine ? [] : (data?.similar_jobs ?? [])
    const trimmed_message = message.trim()
    const message_error = trimmed_message.length > MESSAGE_MAX_LENGTH
        ? `Message must not exceed ${MESSAGE_MAX_LENGTH} characters`
        : ""

    useEffect(() => {
        if (!is_applied) return
        setMessage("")
        showInfoModal({
            title: "Application Sent",
            message: "You have successfully applied for this job.",
        })
    }, [is_applied])

    useEffect(() => {
        if (!is_deleted) return
        showInfoModal({
            title: "Job Deleted",
            message: "Your job posting has been deleted successfully.",
            onConfirm: () => goBack(),
        })
    }, [is_deleted])

    useEffect(() => {
        if (!is_closed) return
        const closed = close_data?.data?.closed
        showInfoModal({
            title: closed ? "Job Closed" : "Job Reopened",
            message: closed
                ? "This job has been marked as closed."
                : "This job has been reopened and is accepting applications again.",
        })
    }, [is_closed, close_data])

    const onChangeMessage = useCallback((text) => {
        setMessage(text)
    }, [])

    const onApply = useCallback(async () => {

        if (!id || job?.applied || job?.closed || is_applying || is_mine) return
        if (trimmed_message.length > MESSAGE_MAX_LENGTH) return

        const resume_name = current_user?.resume?.name

        const confirmed = await showConfirmModal({
            title: "Apply for Job",
            message: resume_name
                ? `Your resume (${resume_name}) will be shared with this business. Do you want to apply?`
                : "You haven't added a resume. You can still apply, or add one from More Options > My Resume first. Do you want to apply?",
        })

        if (confirmed) {
            applyJob({
                id,
                message: trimmed_message || undefined,
            })
        }

    }, [current_user?.resume?.name, id, is_applying, is_mine, job?.applied, job?.closed, trimmed_message])

    const onToggleClosed = useCallback(async () => {

        if (!id || is_closing) return

        const confirmed = await showConfirmModal({
            title: job?.closed ? "Reopen Job" : "Close Job",
            message: job?.closed
                ? "Are you sure you want to reopen this job?"
                : "Are you sure you want to mark this job as closed? Applicants will no longer be able to apply.",
        })

        if (confirmed) closeJob(id)

    }, [id, is_closing, job?.closed])

    const onDelete = useCallback(async () => {

        if (!id || is_deleting) return

        const confirmed = await showConfirmModal({
            title: "Delete Job",
            message: "Are you sure you want to delete this job? This will also remove all applications.",
        })

        if (confirmed) deleteJob(id)

    }, [id, is_deleting])

    const onEdit = useCallback(() => {
        if (!id) return
        navigate(ROUTES.CREATE_JOB, { _id: id })
    }, [id])

    const onViewBusiness = useCallback(() => {
        if (!business?._id) return
        navigate(ROUTES.BUSINESS_DETAILS, { _id: business._id })
    }, [business?._id])

    const onSimilarJobPress = useCallback((item) => {
        if (!item?._id) return
        navigate(ROUTES.JOB_DETAILS, { _id: String(item._id) })
    }, [])

    const onToggleSave = useCallback((job_id = id) => {
        if (!job_id) return
        const saved_id = String(job_id)
        dispatch(toggleSavedJob(saved_id))
        toggleSaved(saved_id).unwrap().catch(() => {
            dispatch(toggleSavedJob(saved_id))
        })
    }, [dispatch, id, toggleSaved])

    const onCallApplicant = useCallback((applicant) => {
        if (!applicant?.phone) return
        const number = `${applicant.dialing_code ?? ""}${applicant.phone}`.replace(/[^\d+]/g, "")
        if (!number) return
        Linking.openURL(`tel:${number}`)
    }, [])

    // Opens the resume the applicant sent with this application (not their current profile resume).
    const onViewApplicantResume = useCallback(async (applicant) => {
        if (!applicant?._id || !applicant.has_resume) return
        try {
            const response = await getResumeLink(applicant._id).unwrap()
            if (response?.data?.url) await Linking.openURL(response.data.url)
        } catch {
            // Errors are shown by the global error middleware.
        }
    }, [getResumeLink])

    const onEmailApplicant = useCallback((applicant) => {
        if (!applicant?.email) return
        Linking.openURL(`mailto:${applicant.email}`)
    }, [])

    return {
        values: {
            data: job,
            business,
            similar_jobs,
            is_mine,
            applicants,
            is_applying,
            is_closing,
            is_deleting,
            is_loading,
            is_error: isError || !id || (!job && !is_loading),
            employment_type_label: getOptionLabel(employment_types, job?.employment_type),
            workplace_type_label: getOptionLabel(workplace_types, job?.workplace_type),
            location_label: getLocationLabel({ location: job?.location, address: business?.address }),
            // Applicants can add or swap their resume right before applying.
            show_resume: Boolean(job) && !is_mine && !job?.applied && !job?.closed,
            show_message: Boolean(job) && !is_mine && !job?.applied && !job?.closed,
            message,
            message_error,
            resume: resume_values.resume,
            is_resume_uploading: resume_values.is_uploading,
            is_resume_opening: resume_values.is_opening,
            apply_label: job?.applied ? "Applied" : job?.closed ? "Job closed" : "Apply now",
            saved: saved_job_ids.includes(String(id)),
            saved_job_ids,
        },
        functions: {
            onViewBusiness,
            onSimilarJobPress,
            onToggleSave,
            onApply,
            onChangeMessage,
            onToggleClosed,
            onDelete,
            onEdit,
            onCallApplicant,
            onEmailApplicant,
            onViewApplicantResume,
            onUploadResume: resume_functions.onPick,
            onViewResume: resume_functions.onView,
        },
    }
}

export default useJobDetailsController
