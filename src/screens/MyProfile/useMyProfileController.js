import { useCallback } from "react"
import { useDispatch } from "react-redux"
import { useModal } from "../../contexts/ModalContext"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { useGetAdCreditBalanceQuery } from "../../redux/apis/AdCredit"
import { authApi } from "../../redux/apis/Auth"
import { baseApi } from "../../redux/apis/Base"
import { clearCredentials } from "../../redux/slices/auth.slice"
import { clearUserData } from "../../redux/slices/general.slice"

const useMyProfileController = () => {

    const dispatch = useDispatch()
    const { showConfirmModal, showInfoModal } = useModal()
    const { data: credit_response } = useGetAdCreditBalanceQuery()
    const ad_credits = credit_response?.data?.ad_credits ?? 0

    const onMarketplace = useCallback(() => {
        navigate(ROUTES.MARKETPLACE)
    }, [])

    const onMyBusiness = useCallback(() => {
        navigate(ROUTES.MY_BUSINESSES)
    }, [])

    const onMyListings = useCallback(() => {
        navigate(ROUTES.MY_LISTINGS)
    }, [])

    const onMyResume = useCallback(() => {
        navigate(ROUTES.MY_RESUME)
    }, [])

    const onSavedBusinesses = useCallback(() => {
        navigate(ROUTES.SAVED_BUSINESSES)
    }, [])

    const onReferrals = useCallback(() => {
        navigate(ROUTES.REFERRALS)
    }, [])

    const onAdCredits = useCallback(() => {
        navigate(ROUTES.BUY_AD_CREDITS)
    }, [])

    const onConnect = useCallback(() => {
        showInfoModal({
            title: "Coming Soon",
            message: "Connect is coming soon. Stay tuned!",
        })
    }, [showInfoModal])

    const onChangePassword = useCallback(() => {
        navigate(ROUTES.CHANGE_PASSWORD)
    }, [])

    const onAboutUs = useCallback(() => {
        navigate(ROUTES.ABOUT_US)
    }, [])

    const onHelpFaq = useCallback(() => {
        navigate(ROUTES.HELP_FAQ)
    }, [])

    const onContactUs = useCallback(() => {
        navigate(ROUTES.CONTACT_US)
    }, [])

    const onPrivacyPolicy = useCallback(() => {
        navigate(ROUTES.PRIVACY_POLICY)
    }, [])

    const onTermsAndConditions = useCallback(() => {
        navigate(ROUTES.TERMS_AND_CONDITIONS)
    }, [])

    const onLogout = useCallback(async () => {

        const confirmed = await showConfirmModal({
            title: "Logout",
            message: "Are you sure you want to logout?"
        })

        if (!confirmed) return

        dispatch(clearCredentials())
        dispatch(clearUserData())

        setTimeout(() => {
            dispatch(baseApi.util.resetApiState())
            dispatch(authApi.util.resetApiState())
        }, 0)

    }, [dispatch, showConfirmModal])

    return {
        values: {
            ad_credits,
        },
        functions: {
            onMyBusiness,
            onMarketplace,
            onMyListings,
            onMyResume,
            onSavedBusinesses,
            onReferrals,
            onAdCredits,
            onConnect,
            onChangePassword,
            onAboutUs,
            onHelpFaq,
            onContactUs,
            onPrivacyPolicy,
            onTermsAndConditions,
            onLogout,
        }
    }
}

export default useMyProfileController
