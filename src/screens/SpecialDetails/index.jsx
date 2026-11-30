import { ActivityIndicator, StyleSheet, View } from "react-native"
import Badge from "../../components/Badge"
import Button from "../../components/Button"
import Empty from "../../components/Empty"
import Icon from "../../components/Icon"
import Image from "../../components/Image"
import Row from "../../components/Row"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useSpecialDetailsController from "./useSpecialDetailsController"

const SpecialDetails = () => {
    const { values, functions } = useSpecialDetailsController()

    if (values.is_loading) {
        return (
            <PrimaryLayout header>
                <View style={styles.loader}>
                    <ActivityIndicator color={colors.primary} size="large" />
                </View>
            </PrimaryLayout>
        )
    }

    if (values.is_error || !values.data) {
        return (
            <PrimaryLayout header>
                <Empty
                    title="Special Not Found"
                    description="This deal is no longer available."
                />
            </PrimaryLayout>
        )
    }

    const special = values.data
    const business = values.business
    const has_redemption = Boolean(values.my_redemption?.code)
    const hero_url = business?.image_url || business?.logo_url
    const valid_to = special.expires_at ? formatDate(special.expires_at) : null

    // "Category · City", as in the prototype's "Auto · Glen Waverley · 1.2 km" (no distance yet).
    const business_meta = [business?.category?.name, business?.address?.city].filter(Boolean).join(" · ")

    return (
        <PrimaryLayout scrollable header>
            <View style={styles.content}>

                {/* Hero: business photo with its logo and the discount badge on top */}
                <View style={styles.hero}>
                    {hero_url ? (
                        <Image source={{ uri: hero_url }} style={styles.hero_image} resize="cover" />
                    ) : (
                        <Icon name="store" size={40} color={colors.primary} />
                    )}
                    {special.discount ? (
                        <View style={styles.hero_discount}>
                            <Text size={12} weight="bold" color={colors.white} lines={1}>
                                {special.discount.toUpperCase()}
                            </Text>
                        </View>
                    ) : null}
                    {business?.logo_url ? (
                        <View style={styles.hero_logo}>
                            <Image source={{ uri: business.logo_url }} style={styles.hero_logo_image} resize="cover" />
                        </View>
                    ) : null}
                </View>

                {/* Details */}
                <View style={styles.details}>
                    {business?.name ? (
                        <Text size={14} weight="semibold" color={colors.primary} lines={1}>
                            {business.name}
                        </Text>
                    ) : null}
                    {business_meta ? (
                        <Text size={12} color={colors.gray} lines={1}>
                            {business_meta}
                        </Text>
                    ) : null}
                    <Text size={22} weight="bold" style={styles.title}>
                        {special.title}
                    </Text>
                    {special.discount ? (
                        <Text size={15} weight="bold" color={colors.danger}>
                            {special.discount}
                        </Text>
                    ) : null}

                    {!values.is_available || has_redemption ? (
                        <Row align="center" gap={8} style={styles.meta}>
                            {!values.is_available ? <Badge label="Unavailable" mode="danger" /> : null}
                            {has_redemption ? <Badge label="Redeemed" mode="muted" /> : null}
                        </Row>
                    ) : null}

                    {special.description ? (
                        <Text size={14} color={colors.dark_gray} style={styles.description}>
                            {special.description}
                        </Text>
                    ) : null}
                    {valid_to ? (
                        <Row align="center" gap={6} style={styles.valid_row}>
                            <Icon name="calendar" size={14} color={colors.gray} />
                            <Text size={13} color={colors.gray}>
                                Valid to {valid_to}
                            </Text>
                        </Row>
                    ) : null}
                </View>

                {/* Link to the business, as in the prototype's "View Saif Autoworks" row */}
                {business ? (
                    <Touchable onPress={functions.onViewBusiness}>
                        <Row align="center" gap={10} style={styles.link_row}>
                            <Icon name="store" size={18} color={colors.primary} />
                            <Text size={14} weight="semibold" lines={1} style={styles.link_text}>
                                View {business.name}
                            </Text>
                            <Icon name="chevron-right" size={18} color={colors.gray} />
                        </Row>
                    </Touchable>
                ) : null}

                {!values.is_mine ? (
                    <View style={styles.cta}>
                        <Button
                            loading={values.is_redeeming}
                            disabled={!values.is_available && !has_redemption}
                            onPress={functions.onRedeem}
                        >
                            {has_redemption ? "View your code" : "Redeem now"}
                        </Button>
                        <Text size={12} color={colors.gray} align="center">
                            One code per member per deal. Show it to staff at the counter.
                        </Text>
                    </View>
                ) : (
                    <Text size={12} color={colors.gray} align="center">
                        This is your business special. Members can redeem it from the Specials tab.
                    </Text>
                )}
            </View>
        </PrimaryLayout>
    )
}

export default SpecialDetails

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: heightPixel(80),
    },
    content: {
        gap: heightPixel(16),
        paddingBottom: heightPixel(24),
    },
    hero: {
        height: heightPixel(190),
        borderRadius: widthPixel(16),
        overflow: "hidden",
        backgroundColor: colors.lightest_primary,
        alignItems: "center",
        justifyContent: "center",
    },
    hero_image: {
        width: "100%",
        height: "100%",
    },
    hero_discount: {
        position: "absolute",
        top: heightPixel(12),
        right: widthPixel(12),
        backgroundColor: colors.danger,
        borderRadius: widthPixel(6),
        paddingHorizontal: widthPixel(10),
        paddingVertical: heightPixel(4),
    },
    hero_logo: {
        position: "absolute",
        left: widthPixel(12),
        bottom: heightPixel(12),
        width: widthPixel(52),
        height: widthPixel(52),
        borderRadius: widthPixel(12),
        borderWidth: 2,
        borderColor: colors.white,
        overflow: "hidden",
        backgroundColor: colors.white,
    },
    hero_logo_image: {
        width: "100%",
        height: "100%",
    },
    details: {
        gap: heightPixel(4),
    },
    title: {
        marginTop: heightPixel(6),
    },
    meta: {
        flexWrap: "wrap",
        marginTop: heightPixel(4),
    },
    description: {
        marginTop: heightPixel(6),
        lineHeight: heightPixel(22),
    },
    valid_row: {
        width: "auto",
        marginTop: heightPixel(6),
    },
    link_row: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.light_gray,
        borderRadius: widthPixel(12),
        paddingHorizontal: widthPixel(14),
        paddingVertical: heightPixel(14),
    },
    link_text: {
        flex: 1,
    },
    cta: {
        gap: heightPixel(10),
    },
})
