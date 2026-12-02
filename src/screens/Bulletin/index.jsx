import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import images from "../../assets/images"
import Button from "../../components/Button"
import Icon from "../../components/Icon"
import Image from "../../components/Image"
import Row from "../../components/Row"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { GLOBAL_HORIZONTAL_PADDING, heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useBulletinController from "./useBulletinController"

const CoverPage = ({ month_label, ads_count, width }) => (
    <View style={[styles.page, width ? { width } : null]}>
        <View style={[styles.sheet, styles.cover_sheet]}>
            <LinearGradient
                colors={["#063D2D", "#0B6D2D", "#2a8c46"]}
                locations={[0, 0.7, 1]}
                start={{ x: 0.15, y: 0 }}
                end={{ x: 0.85, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <View style={styles.cover_glow} />
            <View style={styles.cover_body}>
                <View style={styles.cover_logo_wrap}>
                    <Image
                        source={images.logo}
                        style={styles.cover_logo}
                        resize="contain"
                    />
                </View>
                <Image
                    source={images.logo_horizontal_white}
                    style={styles.cover_wordmark}
                    resize="contain"
                />
                <Text size={11} weight="semibold" color="rgba(255,255,255,0.8)" style={styles.cover_kicker}>
                    MONTHLY BULLETIN
                </Text>
                <Text size={32} weight="bold" color={colors.white} align="center" style={styles.cover_month}>
                    {month_label}
                </Text>
                <Text size={13} color="rgba(255,255,255,0.88)" align="center" style={styles.cover_copy}>
                    {ads_count
                        ? `${ads_count} member deal${ads_count === 1 ? "" : "s"} from local Jamati businesses.`
                        : "No live ads this month yet."}
                    {"\n"}New issue on the 1st of every month.
                </Text>
                <View style={styles.swipe_chip}>
                    <Text size={12} weight="semibold" color={colors.white}>
                        Swipe to browse
                    </Text>
                    <Icon name="chevron-right" size={14} color={colors.white} />
                </View>
            </View>
        </View>
    </View>
)

const AdPage = ({ special, width, onViewDeal }) => {
    const business = special?.business
    const media = business?.image_url || business?.logo_url
    const ends = formatDate(special?.expires_at, { format: "D MMM YYYY" })
    const meta = [
        business?.name,
        business?.category?.name,
    ].filter(Boolean).join(" · ")

    return (
        <View style={[styles.page, width ? { width } : null]}>
            <View style={styles.sheet}>
                <View style={styles.ad_media}>
                    {media ? (
                        <Image source={{ uri: media }} style={styles.ad_image} resize="cover" />
                    ) : (
                        <LinearGradient
                            colors={[colors.lightest_primary, colors.light_gray]}
                            style={StyleSheet.absoluteFill}
                        />
                    )}
                    <View style={styles.ad_tag}>
                        <Text size={10} weight="bold" color={colors.gray}>
                            AD
                        </Text>
                    </View>
                    {special?.discount ? (
                        <View style={styles.discount}>
                            <Text size={12} weight="bold" color={colors.white}>
                                {String(special.discount).toUpperCase()}
                            </Text>
                        </View>
                    ) : null}
                </View>
                <View style={styles.ad_body}>
                    <View style={styles.ad_copy}>
                        <Text size={12} color={colors.gray} lines={1}>
                            {meta || "Community business"}
                        </Text>
                        <Text size={18} weight="bold" lines={3} style={styles.ad_title}>
                            {special?.title}
                        </Text>
                        {special?.description ? (
                            <Text size={13} color={colors.dark_gray} lines={3} style={styles.ad_desc}>
                                {special.description}
                            </Text>
                        ) : null}
                        {ends ? (
                            <Text size={12} color={colors.gray} style={styles.ad_ends}>
                                Ends {ends}
                            </Text>
                        ) : null}
                    </View>
                    <View style={styles.ad_cta}>
                        <Button onPress={() => onViewDeal(special?._id)}>
                            View deal
                        </Button>
                    </View>
                </View>
            </View>
        </View>
    )
}

const AdvertisePage = ({ width, onAdvertise }) => (
    <View style={[styles.page, width ? { width } : null]}>
        <View style={[styles.sheet, styles.advertise_sheet]}>
            <Icon
                name="megaphone"
                size={56}
                space
                rounded="half"
                background={colors.lightest_primary}
                color={colors.primary}
            />
            <Text size={18} weight="bold" align="center">
                Advertise in the Bulletin
            </Text>
            <Text size={13} color={colors.gray} align="center" style={styles.advertise_copy}>
                Premium-style posting: your first live special is free. Extra ads use 1 ad credit. Every ad also runs 30 days in Specials.
            </Text>
            <Button onPress={onAdvertise}>
                Advertise your business
            </Button>
        </View>
    </View>
)

const Bulletin = () => {
    const { values, functions } = useBulletinController()

    if (values.is_loading) {
        return (
            <PrimaryLayout header>
                <View style={styles.loader}>
                    <ActivityIndicator color={colors.primary} size="large" />
                </View>
            </PrimaryLayout>
        )
    }

    return (
        <PrimaryLayout header>
            <View style={styles.container}>
                <View style={styles.pager} onLayout={functions.onLayoutPager}>
                    {values.page_width ? (
                        <FlatList
                            ref={values.list_ref}
                            data={values.pages}
                            keyExtractor={(item) => item.key}
                            horizontal
                            pagingEnabled
                            decelerationRate="fast"
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={functions.onMomentumScrollEnd}
                            getItemLayout={(_, index) => ({
                                length: values.page_width,
                                offset: values.page_width * index,
                                index,
                            })}
                            renderItem={({ item }) => {
                                if (item.type === "cover") {
                                    return (
                                        <CoverPage
                                            month_label={values.month_label}
                                            ads_count={values.ads_count}
                                            width={values.page_width}
                                        />
                                    )
                                }
                                if (item.type === "advertise") {
                                    return (
                                        <AdvertisePage
                                            width={values.page_width}
                                            onAdvertise={functions.onAdvertise}
                                        />
                                    )
                                }
                                return (
                                    <AdPage
                                        special={item.special}
                                        width={values.page_width}
                                        onViewDeal={functions.onViewDeal}
                                    />
                                )
                            }}
                        />
                    ) : null}
                </View>

                <Row align="center" justify="center" gap={14} style={styles.controls}>
                    <Touchable
                        onPress={functions.onPrev}
                        disabled={!values.can_prev}
                        style={[styles.nav_btn, !values.can_prev && styles.nav_btn_disabled]}
                    >
                        <Icon name="chevron-left" size={16} color={values.can_prev ? colors.dark_gray : colors.light_gray} />
                    </Touchable>
                    <Text size={12} weight="semibold" color={colors.gray}>
                        {values.page_label}
                    </Text>
                    <Touchable
                        onPress={functions.onNext}
                        disabled={!values.can_next}
                        style={[styles.nav_btn, !values.can_next && styles.nav_btn_disabled]}
                    >
                        <Icon name="chevron-right" size={16} color={values.can_next ? colors.dark_gray : colors.light_gray} />
                    </Touchable>
                </Row>
            </View>
        </PrimaryLayout>
    )
}

export default Bulletin

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    container: {
        flex: 1,
        marginHorizontal: -GLOBAL_HORIZONTAL_PADDING,
    },
    pager: {
        flex: 1,
    },
    page: {
        paddingHorizontal: widthPixel(18),
        paddingTop: heightPixel(2),
        paddingBottom: heightPixel(8),
    },
    sheet: {
        flex: 1,
        borderRadius: widthPixel(18),
        overflow: "hidden",
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.light_gray,
        // Soft card lift like prototype .bx
        shadowColor: "#15201A",
        shadowOpacity: 0.07,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    cover_sheet: {
        backgroundColor: colors.primary,
        borderWidth: 0,
    },
    cover_glow: {
        position: "absolute",
        top: heightPixel(-40),
        right: widthPixel(-40),
        width: widthPixel(200),
        height: widthPixel(200),
        borderRadius: widthPixel(100),
        backgroundColor: "rgba(192, 40, 45, 0.35)",
    },
    cover_body: {
        flex: 1,
        zIndex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: widthPixel(22),
        paddingVertical: heightPixel(26),
    },
    cover_logo_wrap: {
        width: widthPixel(92),
        height: widthPixel(92),
        borderRadius: widthPixel(22),
        backgroundColor: colors.white,
        padding: widthPixel(8),
        marginBottom: heightPixel(16),
        alignItems: "center",
        justifyContent: "center",
    },
    cover_logo: {
        width: "100%",
        height: "100%",
    },
    cover_wordmark: {
        width: widthPixel(190),
        height: heightPixel(28),
    },
    cover_kicker: {
        letterSpacing: 4.2,
        marginTop: heightPixel(8),
        opacity: 0.9,
    },
    cover_month: {
        marginTop: heightPixel(14),
        lineHeight: heightPixel(36),
    },
    cover_copy: {
        marginTop: heightPixel(10),
        lineHeight: heightPixel(20),
    },
    swipe_chip: {
        marginTop: heightPixel(26),
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(6),
        paddingHorizontal: widthPixel(14),
        paddingVertical: heightPixel(8),
        borderRadius: heightPixel(18),
        backgroundColor: "rgba(255,255,255,0.16)",
    },
    ad_media: {
        height: heightPixel(236),
        flexShrink: 0,
        backgroundColor: colors.light_gray,
    },
    ad_image: {
        width: "100%",
        height: "100%",
    },
    ad_tag: {
        position: "absolute",
        top: heightPixel(10),
        right: widthPixel(10),
        backgroundColor: "rgba(255,255,255,0.92)",
        paddingHorizontal: widthPixel(7),
        paddingVertical: heightPixel(3),
        borderRadius: widthPixel(5),
        zIndex: 2,
    },
    discount: {
        position: "absolute",
        bottom: heightPixel(12),
        left: widthPixel(14),
        backgroundColor: colors.accent,
        paddingHorizontal: widthPixel(11),
        paddingVertical: heightPixel(5),
        borderRadius: widthPixel(7),
        zIndex: 2,
    },
    ad_body: {
        flex: 1,
        paddingHorizontal: widthPixel(16),
        paddingTop: heightPixel(14),
        paddingBottom: heightPixel(16),
    },
    ad_copy: {
        gap: heightPixel(4),
    },
    ad_title: {
        marginTop: heightPixel(2),
        lineHeight: heightPixel(24),
    },
    ad_desc: {
        marginTop: heightPixel(4),
        lineHeight: heightPixel(18),
    },
    ad_ends: {
        marginTop: heightPixel(6),
    },
    ad_cta: {
        marginTop: "auto",
        paddingTop: heightPixel(14),
    },
    advertise_sheet: {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: widthPixel(22),
        paddingVertical: heightPixel(28),
        gap: heightPixel(12),
    },
    advertise_copy: {
        lineHeight: heightPixel(20),
        marginBottom: heightPixel(4),
    },
    controls: {
        paddingBottom: heightPixel(10),
        paddingTop: heightPixel(2),
        flexShrink: 0,
    },
    nav_btn: {
        width: widthPixel(32),
        height: widthPixel(32),
        borderRadius: widthPixel(16),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.light_gray,
    },
    nav_btn_disabled: {
        opacity: 0.45,
    },
})
