import { StyleSheet, View } from "react-native"
import ProfileHeader from "../../components/ProfileHeader"
import ProfileMenuItem, { MENU_ICON_SIZE, MENU_ROW_GAP, MENU_ROW_PADDING } from "../../components/ProfileMenuItem"
import Text from "../../components/Text"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useMyProfileController from "./useMyProfileController"

const MenuCard = ({ children }) => (
    <View style={styles.card}>
        {children}
    </View>
)

const MenuDivider = () => <View style={styles.divider} />

// Small grey heading above each group of rows.
const MenuSection = ({ title, children }) => (
    <View style={styles.section}>
        {title ? (
            <Text size={11} weight="semibold" color={colors.gray} style={styles.section_title}>
                {title}
            </Text>
        ) : null}
        <MenuCard>
            {children}
        </MenuCard>
    </View>
)

const MyProfile = () => {

    const { values, functions } = useMyProfileController()

    return (
        <PrimaryLayout scrollable bottom_tab header>
            <View style={styles.container}>
                <ProfileHeader />

                <MenuSection title="GENERAL">
                    <ProfileMenuItem
                        icon="shopping-cart"
                        label="Marketplace"
                        onPress={functions.onMarketplace}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="store"
                        label="My Businesses"
                        onPress={functions.onMyBusiness}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="shopping-bag"
                        label="My Listings"
                        onPress={functions.onMyListings}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="file-text"
                        label="My Resume"
                        onPress={functions.onMyResume}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="bookmark"
                        label="Saved"
                        onPress={functions.onSavedBusinesses}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="gift"
                        label="Referrals"
                        onPress={functions.onReferrals}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="ticket"
                        label="Ad Credits"
                        value={String(values.ad_credits)}
                        onPress={functions.onAdCredits}
                    />
                </MenuSection>

                <MenuSection title="COMMUNITY">
                    <ProfileMenuItem
                        icon="users"
                        label="Connect"
                        badge="SOON"
                        onPress={functions.onConnect}
                    />
                </MenuSection>

                <MenuSection title="SECURITY">
                    <ProfileMenuItem
                        icon="lock-keyhole"
                        label="Change Password"
                        onPress={functions.onChangePassword}
                    />
                </MenuSection>

                <MenuSection title="SUPPORT">
                    <ProfileMenuItem
                        icon="info"
                        label="About Us"
                        onPress={functions.onAboutUs}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="circle-help"
                        label="Help & FAQ"
                        onPress={functions.onHelpFaq}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="mail"
                        label="Contact Us"
                        onPress={functions.onContactUs}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="shield"
                        label="Privacy Policy"
                        onPress={functions.onPrivacyPolicy}
                    />
                    <MenuDivider />
                    <ProfileMenuItem
                        icon="file-text"
                        label="Terms & Conditions"
                        onPress={functions.onTermsAndConditions}
                    />
                </MenuSection>

                <MenuSection>
                    <ProfileMenuItem
                        icon="log-out"
                        label="Log Out"
                        onPress={functions.onLogout}
                        color="danger"
                        arrow={false}
                    />
                </MenuSection>
            </View>
        </PrimaryLayout>
    )
}

export default MyProfile

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(20),
    },
    card: {
        borderRadius: heightPixel(16),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        overflow: "hidden",
    },
    section: {
        gap: heightPixel(8),
    },
    section_title: {
        letterSpacing: 0.6,
        paddingHorizontal: widthPixel(4),
    },
    // Starts under the label (not the icon) and stops in line with the chevrons.
    divider: {
        height: heightPixel(1),
        backgroundColor: colors.light_gray,
        marginLeft: widthPixel(MENU_ROW_PADDING + MENU_ROW_GAP) + heightPixel(MENU_ICON_SIZE),
        marginRight: widthPixel(MENU_ROW_PADDING),
    },
})
