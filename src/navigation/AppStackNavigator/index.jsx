import { createStackNavigator } from "@react-navigation/stack"
import { GLOBAL_HEADER_OPTIONS, NAVIGATORS, ROUTES, ROUTES_OPTIONS } from "../../helpers/routes"
import BusinessDetails from "../../screens/BusinessDetails"
import BusinessJobs from "../../screens/BusinessJobs"
import BusinessServices from "../../screens/BusinessServices"
// Bulletin module hidden for now
// import Bulletin from "../../screens/Bulletin"
import BillboardMagazine from "../../screens/BillboardMagazine"
import BusinessBillboard from "../../screens/BusinessBillboard"
import BusinessSpecials from "../../screens/BusinessSpecials"
import BuyAdCredits from "../../screens/BuyAdCredits"
import Categories from "../../screens/Categories"
import CreateBusiness from "../../screens/CreateBusiness"
import CreateJob from "../../screens/CreateJob"
import PickLocation from "../../screens/PickLocation"
import CreateListing from "../../screens/CreateListing"
import CreateService from "../../screens/CreateService"
import CreateSpecial from "../../screens/CreateSpecial"
import JobDetails from "../../screens/JobDetails"
import Marketplace from "../../screens/Marketplace"
import MarketplaceDetails from "../../screens/MarketplaceDetails"
import MyBusinessDetails from "../../screens/MyBusinessDetails"
import MyBusinesses from "../../screens/MyBusinesses"
import MyListings from "../../screens/MyListings"
import RedeemSuccess from "../../screens/RedeemSuccess"
import Referrals from "../../screens/Referrals"
import SavedBusinesses from "../../screens/SavedBusinesses"
import ReferralUsers from "../../screens/ReferralUsers"
import SpecialDetails from "../../screens/SpecialDetails"
import VerifyRedemption from "../../screens/VerifyRedemption"
import WriteReview from "../../screens/WriteReview"
import AboutUs from "../../screens/AboutUs"
import HelpFaq from "../../screens/HelpFaq"
import ChangePassword from "../../screens/ChangePassword"
import ContactUs from "../../screens/ContactUs"
import EditProfile from "../../screens/EditProfile"
import MyResume from "../../screens/MyResume"
import Notifications from "../../screens/Notifications"
import PrivacyPolicy from "../../screens/PrivacyPolicy"
import TermsAndConditions from "../../screens/TermsAndConditions"
import BottomNavigator from "../BottomNavigator"

const Stack = createStackNavigator()

const AppStackNavigator = () => {

    return (
        <Stack.Navigator screenOptions={GLOBAL_HEADER_OPTIONS}>
            <Stack.Screen name={NAVIGATORS.BOTTOM} component={BottomNavigator} options={ROUTES_OPTIONS[NAVIGATORS.BOTTOM]} />

            <Stack.Screen name={ROUTES.CHANGE_PASSWORD} component={ChangePassword} options={ROUTES_OPTIONS[ROUTES.CHANGE_PASSWORD]} />
            <Stack.Screen name={ROUTES.EDIT_PROFILE} component={EditProfile} options={ROUTES_OPTIONS[ROUTES.EDIT_PROFILE]} />
            <Stack.Screen name={ROUTES.MY_RESUME} component={MyResume} options={ROUTES_OPTIONS[ROUTES.MY_RESUME]} />

            <Stack.Screen name={ROUTES.NOTIFICATIONS} component={Notifications} options={ROUTES_OPTIONS[ROUTES.NOTIFICATIONS]} />
            <Stack.Screen name={ROUTES.REFERRALS} component={Referrals} options={ROUTES_OPTIONS[ROUTES.REFERRALS]} />
            <Stack.Screen name={ROUTES.REFERRAL_USERS} component={ReferralUsers} options={ROUTES_OPTIONS[ROUTES.REFERRAL_USERS]} />
            <Stack.Screen name={ROUTES.MY_BUSINESSES} component={MyBusinesses} options={ROUTES_OPTIONS[ROUTES.MY_BUSINESSES]} />
            <Stack.Screen name={ROUTES.CREATE_BUSINESS} component={CreateBusiness} options={ROUTES_OPTIONS[ROUTES.CREATE_BUSINESS]} />
            <Stack.Screen name={ROUTES.PICK_LOCATION} component={PickLocation} options={ROUTES_OPTIONS[ROUTES.PICK_LOCATION]} />
            <Stack.Screen name={ROUTES.MY_BUSINESS_DETAILS} component={MyBusinessDetails} options={ROUTES_OPTIONS[ROUTES.MY_BUSINESS_DETAILS]} />
            <Stack.Screen name={ROUTES.MARKETPLACE} component={Marketplace} options={ROUTES_OPTIONS[ROUTES.MARKETPLACE]} />
            <Stack.Screen name={ROUTES.MY_LISTINGS} component={MyListings} options={ROUTES_OPTIONS[ROUTES.MY_LISTINGS]} />
            <Stack.Screen name={ROUTES.SAVED_BUSINESSES} component={SavedBusinesses} options={ROUTES_OPTIONS[ROUTES.SAVED_BUSINESSES]} />
            <Stack.Screen name={ROUTES.CREATE_LISTING} component={CreateListing} options={ROUTES_OPTIONS[ROUTES.CREATE_LISTING]} />
            <Stack.Screen name={ROUTES.CREATE_JOB} component={CreateJob} options={ROUTES_OPTIONS[ROUTES.CREATE_JOB]} />
            <Stack.Screen name={ROUTES.JOB_DETAILS} component={JobDetails} options={ROUTES_OPTIONS[ROUTES.JOB_DETAILS]} />
            <Stack.Screen name={ROUTES.BUSINESS_DETAILS} component={BusinessDetails} options={ROUTES_OPTIONS[ROUTES.BUSINESS_DETAILS]} />
            <Stack.Screen name={ROUTES.WRITE_REVIEW} component={WriteReview} options={ROUTES_OPTIONS[ROUTES.WRITE_REVIEW]} />
            <Stack.Screen name={ROUTES.BUSINESS_JOBS} component={BusinessJobs} options={ROUTES_OPTIONS[ROUTES.BUSINESS_JOBS]} />
            <Stack.Screen name={ROUTES.BUSINESS_SPECIALS} component={BusinessSpecials} options={ROUTES_OPTIONS[ROUTES.BUSINESS_SPECIALS]} />
            <Stack.Screen name={ROUTES.BUSINESS_BILLBOARD} component={BusinessBillboard} options={ROUTES_OPTIONS[ROUTES.BUSINESS_BILLBOARD]} />
            <Stack.Screen name={ROUTES.BUY_AD_CREDITS} component={BuyAdCredits} options={ROUTES_OPTIONS[ROUTES.BUY_AD_CREDITS]} />
            <Stack.Screen name={ROUTES.BUSINESS_SERVICES} component={BusinessServices} options={ROUTES_OPTIONS[ROUTES.BUSINESS_SERVICES]} />
            {/* Bulletin module hidden for now */}
            {/* <Stack.Screen name={ROUTES.BULLETIN} component={Bulletin} options={ROUTES_OPTIONS[ROUTES.BULLETIN]} /> */}
            <Stack.Screen name={ROUTES.BILLBOARD_MAGAZINE} component={BillboardMagazine} options={ROUTES_OPTIONS[ROUTES.BILLBOARD_MAGAZINE]} />
            <Stack.Screen name={ROUTES.SPECIAL_DETAILS} component={SpecialDetails} options={ROUTES_OPTIONS[ROUTES.SPECIAL_DETAILS]} />
            <Stack.Screen name={ROUTES.CREATE_SPECIAL} component={CreateSpecial} options={ROUTES_OPTIONS[ROUTES.CREATE_SPECIAL]} />
            <Stack.Screen name={ROUTES.CREATE_SERVICE} component={CreateService} options={ROUTES_OPTIONS[ROUTES.CREATE_SERVICE]} />
            <Stack.Screen name={ROUTES.REDEEM_SUCCESS} component={RedeemSuccess} options={ROUTES_OPTIONS[ROUTES.REDEEM_SUCCESS]} />
            <Stack.Screen name={ROUTES.VERIFY_REDEMPTION} component={VerifyRedemption} options={ROUTES_OPTIONS[ROUTES.VERIFY_REDEMPTION]} />
            <Stack.Screen name={ROUTES.MARKETPLACE_DETAILS} component={MarketplaceDetails} options={ROUTES_OPTIONS[ROUTES.MARKETPLACE_DETAILS]} />
            <Stack.Screen name={ROUTES.CATEGORIES} component={Categories} options={ROUTES_OPTIONS[ROUTES.CATEGORIES]} />
            <Stack.Screen name={ROUTES.ABOUT_US} component={AboutUs} options={ROUTES_OPTIONS[ROUTES.ABOUT_US]} />
            <Stack.Screen name={ROUTES.HELP_FAQ} component={HelpFaq} options={ROUTES_OPTIONS[ROUTES.HELP_FAQ]} />
            <Stack.Screen name={ROUTES.TERMS_AND_CONDITIONS} component={TermsAndConditions} options={ROUTES_OPTIONS[ROUTES.TERMS_AND_CONDITIONS]} />
            <Stack.Screen name={ROUTES.PRIVACY_POLICY} component={PrivacyPolicy} options={ROUTES_OPTIONS[ROUTES.PRIVACY_POLICY]} />
            <Stack.Screen name={ROUTES.CONTACT_US} component={ContactUs} options={ROUTES_OPTIONS[ROUTES.CONTACT_US]} />
        </Stack.Navigator>
    )
}

export default AppStackNavigator
