import HeaderLeft from "../components/Navigation/HeaderLeft"
import HeaderTitle from "../components/Navigation/HeaderTitle"
import NotificationsBell from "../components/Navigation/NotificationsBell"
import SellButton from "../components/Navigation/SellButton"
import { StyleSheet, View } from "react-native"
import colors from "./colors"
import { GLOBAL_HORIZONTAL_PADDING, HEADER_HEIGHT } from "./metrics"
import { goBack } from "./navigation"

const headerBack = () => (
    <HeaderLeft name="chevron-left" onPress={goBack} type="secondary" />
)

const headerNotifications = () => <NotificationsBell />

const header_styles = StyleSheet.create({
    right_group: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
})

const headerSellAndNotifications = () => (
    <View style={header_styles.right_group}>
        <SellButton />
        <NotificationsBell />
    </View>
)

const withTitle = (title, { has_back_button = false } = {}) => ({
    headerTitle: ({ children }) => (
        <HeaderTitle
            title={title || children}
            has_back_button={has_back_button}
        />
    ),
    ...(has_back_button ? { headerLeft: headerBack } : {}),
})

const withLogo = () => ({
    headerTitle: () => <HeaderTitle type="logo" />,
})

const TAB_HEADER = {
    headerLeft: null,
    headerLeftContainerStyle: { paddingLeft: 0 },
    headerTitleContainerStyle: {
        marginHorizontal: 0,
        paddingLeft: GLOBAL_HORIZONTAL_PADDING,
    },
    headerRight: headerNotifications,
}

const tabScreen = (title) => ({
    ...withTitle(title),
    ...TAB_HEADER,
})

const backScreen = (title, { notifications = false, transparent = true } = {}) => ({
    ...withTitle(title, { has_back_button: true }),
    ...(notifications ? { headerRight: headerNotifications } : {}),
    ...(!transparent ? {
        headerTransparent: false,
        headerShadowVisible: false,
        headerStyle: {
            height: HEADER_HEIGHT,
            backgroundColor: colors.background,
        },
    } : {}),
})

export const NAVIGATORS = {
    AUTH_STACK: "AuthStackNavigator",
    APP_STACK: "AppStackNavigator",
    BOTTOM: "BottomNavigator",
}

export const ROUTES = {
    // Auth
    ONBOARDING: "Onboarding",
    LOGIN: "Login",
    SIGNUP: "Signup",
    FORGET_PASSWORD: "ForgetPassword",
    VERIFY_CODE: "VerifyCode",
    SET_PASSWORD: "SetPassword",

    // App
    HOME: "Home",
    SPECIALS: "Specials",
    // BULLETIN: "Bulletin", // Bulletin module hidden for now
    BILLBOARD_MAGAZINE: "BillboardMagazine",
    SPECIAL_DETAILS: "SpecialDetails",
    CREATE_SPECIAL: "CreateSpecial",
    REDEEM_SUCCESS: "RedeemSuccess",
    BUSINESS_SPECIALS: "BusinessSpecials",
    BUSINESS_BILLBOARD: "BusinessBillboard",
    BUY_AD_CREDITS: "BuyAdCredits",
    CREATE_SERVICE: "CreateService",
    BUSINESS_SERVICES: "BusinessServices",
    VERIFY_REDEMPTION: "VerifyRedemption",
    BUSINESSES: "Businesses",
    JOBS: "Jobs",
    MARKETPLACE: "Marketplace",
    MARKETPLACE_DETAILS: "MarketplaceDetails",
    MY_PROFILE: "MyProfile",
    EDIT_PROFILE: "EditProfile",
    CHANGE_PASSWORD: "ChangePassword",
    MY_RESUME: "MyResume",
    NOTIFICATIONS: "Notifications",
    ABOUT_US: "AboutUs",
    HELP_FAQ: "HelpFaq",
    TERMS_AND_CONDITIONS: "TermsAndConditions",
    PRIVACY_POLICY: "PrivacyPolicy",
    CONTACT_US: "ContactUs",
    REFERRALS: "Referrals",
    REFERRAL_USERS: "ReferralUsers",
    MY_BUSINESSES: "MyBusinesses",
    CREATE_BUSINESS: "CreateBusiness",
    PICK_LOCATION: "PickLocation",
    MY_BUSINESS_DETAILS: "MyBusinessDetails",
    MY_LISTINGS: "MyListings",
    SAVED_BUSINESSES: "SavedBusinesses",
    CREATE_LISTING: "CreateListing",
    CREATE_JOB: "CreateJob",
    JOB_DETAILS: "JobDetails",
    BUSINESS_DETAILS: "BusinessDetails",
    WRITE_REVIEW: "WriteReview",
    BUSINESS_JOBS: "BusinessJobs",
    CATEGORIES: "Categories",
}

const HIDDEN_HEADER = { headerShown: false }

export const ROUTES_OPTIONS = {
    [NAVIGATORS.BOTTOM]: HIDDEN_HEADER,
    [NAVIGATORS.APP_STACK]: HIDDEN_HEADER,

    [ROUTES.ONBOARDING]: HIDDEN_HEADER,
    [ROUTES.LOGIN]: HIDDEN_HEADER,
    [ROUTES.SIGNUP]: HIDDEN_HEADER,
    [ROUTES.FORGET_PASSWORD]: HIDDEN_HEADER,
    [ROUTES.VERIFY_CODE]: HIDDEN_HEADER,
    [ROUTES.SET_PASSWORD]: HIDDEN_HEADER,

    // Bottom tabs
    [ROUTES.HOME]: { ...withLogo(), ...TAB_HEADER },
    [ROUTES.SPECIALS]: tabScreen("Specials"),
    [ROUTES.BUSINESSES]: tabScreen("Businesses"),
    [ROUTES.JOBS]: tabScreen("Jobs"),
    [ROUTES.MARKETPLACE]: { ...backScreen("Marketplace"), headerRight: headerSellAndNotifications },
    [ROUTES.MY_PROFILE]: tabScreen("More Options"),

    // Stack screens with back
    // [ROUTES.BULLETIN]: backScreen("Monthly Bulletin"), // Bulletin module hidden for now
    [ROUTES.BILLBOARD_MAGAZINE]: backScreen("Sponsored Billboard"),
    [ROUTES.SPECIAL_DETAILS]: backScreen("Special Details"),
    [ROUTES.CREATE_SPECIAL]: backScreen("Post a Special"),
    [ROUTES.REDEEM_SUCCESS]: backScreen("Your Deal"),
    [ROUTES.BUSINESS_SPECIALS]: backScreen("Manage Specials"),
    [ROUTES.BUSINESS_BILLBOARD]: backScreen("Billboard"),
    [ROUTES.BUY_AD_CREDITS]: backScreen("Buy Ad Credits"),
    [ROUTES.CREATE_SERVICE]: backScreen("Add Service"),
    [ROUTES.BUSINESS_SERVICES]: backScreen("Manage Services"),
    [ROUTES.VERIFY_REDEMPTION]: backScreen("Verify Code"),
    [ROUTES.MARKETPLACE_DETAILS]: backScreen("Listing Details"),
    [ROUTES.EDIT_PROFILE]: backScreen("Edit Profile"),
    [ROUTES.CHANGE_PASSWORD]: backScreen("Change Password"),
    [ROUTES.MY_RESUME]: backScreen("My Resume"),
    [ROUTES.NOTIFICATIONS]: backScreen("Notifications"),
    [ROUTES.ABOUT_US]: backScreen("About Us"),
    [ROUTES.HELP_FAQ]: backScreen("Help & FAQ"),
    [ROUTES.TERMS_AND_CONDITIONS]: backScreen("Terms & Conditions"),
    [ROUTES.PRIVACY_POLICY]: backScreen("Privacy Policy"),
    [ROUTES.CONTACT_US]: backScreen("Contact Us"),
    [ROUTES.REFERRALS]: backScreen("Referrals"),
    [ROUTES.REFERRAL_USERS]: backScreen("Referred Users"),
    [ROUTES.MY_BUSINESSES]: backScreen("My Businesses"),
    [ROUTES.CREATE_BUSINESS]: backScreen("Add Business"),
    [ROUTES.PICK_LOCATION]: backScreen("Set Location", { transparent: false }),
    [ROUTES.MY_BUSINESS_DETAILS]: backScreen("My Business"),
    [ROUTES.MY_LISTINGS]: backScreen("My Listings"),
    [ROUTES.SAVED_BUSINESSES]: backScreen("Saved"),
    [ROUTES.CREATE_LISTING]: backScreen("Add Listing"),
    [ROUTES.CREATE_JOB]: backScreen("Post a Job"),
    [ROUTES.JOB_DETAILS]: backScreen("Job Details"),
    [ROUTES.BUSINESS_DETAILS]: backScreen("Business Details"),
    [ROUTES.WRITE_REVIEW]: backScreen("Write Review"),
    [ROUTES.BUSINESS_JOBS]: backScreen("Business Jobs"),
    [ROUTES.CATEGORIES]: backScreen("Categories"),
}

export const GLOBAL_HEADER_OPTIONS = {
    headerShown: true,
    headerTitleAlign: "left",
    headerTransparent: true,
    headerTintColor: colors.white,
    headerBackButtonVisible: false,
    headerLeftContainerStyle: { paddingLeft: GLOBAL_HORIZONTAL_PADDING },
    headerRightContainerStyle: { paddingRight: GLOBAL_HORIZONTAL_PADDING },
    headerStyle: { height: HEADER_HEIGHT },
}
