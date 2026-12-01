import { errorCodes, isErrorWithCode, pick, types } from "@react-native-documents/picker"
import { useCallback } from "react"
import { Linking } from "react-native"
import { useSelector } from "react-redux"
import { useModal } from "../contexts/ModalContext"
import {
    useDeleteResumeMutation,
    useGetMyResumeLinkMutation,
    useUploadResumeMutation,
} from "../redux/apis/User"
import { selectUser } from "../redux/selectors"

export const RESUME_MAX_SIZE = 5 * 1024 * 1024

export const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return ""
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Shared by the My Resume screen and the job details page.
const useResume = () => {

    const user = useSelector(selectUser)
    const resume = user?.resume?.name ? user.resume : null
    const { showConfirmModal, showInfoModal } = useModal()

    const [uploadResume, { isLoading: is_uploading }] = useUploadResumeMutation()
    const [deleteResume, { isLoading: is_deleting }] = useDeleteResumeMutation()
    const [getLink, { isLoading: is_opening }] = useGetMyResumeLinkMutation()

    const onPick = useCallback(async () => {

        let file

        try {
            const [picked] = await pick({ type: [types.pdf], allowMultiSelection: false })
            file = picked
        } catch (error) {
            if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) return
            showInfoModal({ title: "Unable to open files", message: "Please try again." })
            return
        }

        if (!file?.uri) return

        if (file.type && file.type !== "application/pdf") {
            showInfoModal({ title: "PDF only", message: "Please choose a PDF file." })
            return
        }

        if (file.size && file.size > RESUME_MAX_SIZE) {
            showInfoModal({ title: "File too large", message: "Your resume must be 5 MB or smaller." })
            return
        }

        if (resume) {
            const confirmed = await showConfirmModal({
                title: "Replace Resume",
                message: "Your new resume will be used for future applications. Businesses you've already applied to will still see the resume you sent them.",
            })
            if (!confirmed) return
        }

        const body = new FormData()
        body.append("resume", {
            uri: file.uri,
            name: file.name || "resume.pdf",
            type: "application/pdf",
        })

        try {
            await uploadResume(body).unwrap()
            showInfoModal({
                title: "Resume Saved",
                message: "Your resume will be shared with businesses when you apply for their jobs.",
            })
        } catch {
            // Errors are shown by the global error middleware.
        }

    }, [resume, showConfirmModal, showInfoModal, uploadResume])

    const onView = useCallback(async () => {
        try {
            const response = await getLink().unwrap()
            if (response?.data?.url) await Linking.openURL(response.data.url)
        } catch {
            // Errors are shown by the global error middleware.
        }
    }, [getLink])

    const onRemove = useCallback(async () => {

        const confirmed = await showConfirmModal({
            title: "Remove Resume",
            message: "Your resume won't be attached to future applications. Businesses you've already applied to will still see the resume you sent them.",
        })

        if (!confirmed) return

        try {
            await deleteResume().unwrap()
            showInfoModal({
                title: "Resume Removed",
                message: "Your resume has been removed from your profile.",
            })
        } catch {
            // Errors are shown by the global error middleware.
        }

    }, [deleteResume, showConfirmModal, showInfoModal])

    return {
        values: {
            resume,
            size_label: formatFileSize(resume?.size),
            is_uploading,
            is_deleting,
            is_opening,
        },
        functions: {
            onPick,
            onView,
            onRemove,
        },
    }
}

export default useResume
