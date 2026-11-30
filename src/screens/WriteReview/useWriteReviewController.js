import { useRoute } from "@react-navigation/native"
import { useCallback, useEffect, useState } from "react"
import { useModal } from "../../contexts/ModalContext"
import { goBack } from "../../helpers/navigation"
import {
    useCreateBusinessReviewMutation,
    useGetReviewContextQuery,
} from "../../redux/apis/Business"

const useWriteReviewController = () => {

    const { params } = useRoute()
    const id = params?._id
    const { showInfoModal } = useModal()

    const {
        data,
        isLoading,
        isError,
    } = useGetReviewContextQuery(id, { skip: !id })

    const [submit, { isSuccess, isLoading: is_submitting }] = useCreateBusinessReviewMutation()

    const context = data?.data ?? {}
    const already_reviewed = Boolean(context.my_review)

    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState("")
    const [rating_error, setRatingError] = useState("")

    useEffect(() => {
        if (!isSuccess) return
        showInfoModal({
            title: "Thank You!",
            message: "Your review has been submitted.",
            onConfirm: goBack,
        })
    }, [isSuccess, showInfoModal])

    const onSelectRating = useCallback((value) => {
        setRating(value)
        setRatingError("")
    }, [])

    const onChangeComment = useCallback((value) => {
        setComment(value)
    }, [])

    const onSubmit = useCallback(() => {
        if (!id || already_reviewed) return

        if (!rating) {
            setRatingError("Please select a rating")
            return
        }

        submit({
            id,
            body: {
                rating,
                comment: comment.trim(),
            },
        })
    }, [already_reviewed, comment, id, rating, submit])

    return {
        values: {
            business_name: context.business_name || "Business",
            logo_url: context.logo_url,
            is_owner: Boolean(context.is_owner),
            already_reviewed,
            rating,
            comment,
            rating_error,
            is_loading: isLoading,
            is_error: isError || !id,
            is_submitting,
        },
        functions: {
            onSelectRating,
            onChangeComment,
            onSubmit,
        },
    }
}

export default useWriteReviewController
