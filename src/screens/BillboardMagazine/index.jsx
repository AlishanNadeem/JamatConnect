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
import useBillboardMagazineController from "./useBillboardMagazineController"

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
            <View style={styles.cover_body}>
                <View style={styles.cover_logo_wrap}>
                    <Image
                        source={images.logo}
                        style={styles.cover_logo}
                        resize="contain"
                    />
                </View>
                <Text size={11} weight="semibold" color="rgba(255,255,255,0.8)" style={styles.cover_kicker}>
                    SPONSORED BILLBOARD
                </Text>
                <Text size={32} weight="bold" color={colors.white} align="center" style={styles.cover_month}>
                    {month_label}
                </Text>
                <Text size={13} color="rgba(255,255,255,0.88)" align="center" style={styles.cover_copy}>
                    {ads_count
                        ? `${ads_count} sponsored deal${ads_count === 1 ? "" : "s"} from local Jamati businesses.`
                        : "No sponsored billboards right now."}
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

const BillboardCard = ({ slot, onViewDeal }) => {
    const special = slot?.special
    const business = special?.business || slot?.business
    // Prefer cover/business photo; logo only as last resort.
    const media = business?.image_url || business?.logo_url
    const ends = formatDate(special?.expires_at, { format: "D MMM YYYY" })
    const meta = [
        business?.name,
        business?.category?.name,
    ].filter(Boolean).join(" · ")
    const detail = [
        special?.discount,
        ends ? `Ends ${ends}` : null,
    ].filter(Boolean).join(" · ")

    return (
        <View style={styles.card}>
            <View style={styles.card_media}>
                {media ? (
                    <Image source={{ uri: media }} style={styles.card_image} resize="cover" />
                ) : (
                    <View style={[StyleSheet.absoluteFill, styles.card_media_fallback]} />
                )}
                <View style={styles.ad_tag}>
                    <Text size={9} weight="bold" color={colors.gray}>
                        AD
                    </Text>
                </View>
            </View>

            <View style={styles.card_footer}>
                <View style={styles.card_copy}>
                    <Text size={11} color={colors.gray} lines={1}>
                        {meta || "Community business"}
                    </Text>
                    <Text size={14} weight="bold" lines={1} style={styles.card_title}>
                        {special?.title}
                    </Text>
                    {detail ? (
                        <Text size={11} color={colors.gray} lines={1}>
                            {detail}
                        </Text>
                    ) : null}
                </View>
                <Button
                    size="sm"
                    onPress={() => onViewDeal(special?._id)}
                    style={styles.card_cta}
                >
                    View deal
                </Button>
            </View>
        </View>
    )
}

const SLOTS_PER_PAGE = 3

const AdsPage = ({ slots, width, onViewDeal }) => {
    // Always reserve 3 equal rows so a short page still fills the sheet.
    const rows = Array.from({ length: SLOTS_PER_PAGE }, (_, index) => slots[index] ?? null)

    return (
        <View style={[styles.page, width ? { width } : null]}>
            <View style={[styles.sheet, styles.ads_sheet]}>
                {rows.map((slot, index) => (
                    slot ? (
                        <BillboardCard
                            key={slot._id ?? index}
                            slot={slot}
                            onViewDeal={onViewDeal}
                        />
                    ) : (
                        <View key={`empty-${index}`} style={styles.card_empty} />
                    )
                ))}
            </View>
        </View>
    )
}

const BillboardMagazine = () => {
    const { values, functions } = useBillboardMagazineController()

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
                                return (
                                    <AdsPage
                                        slots={item.slots}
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

export default BillboardMagazine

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
        flex: 1,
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
    ads_sheet: {
        padding: widthPixel(12),
        gap: heightPixel(10),
    },
    card: {
        flex: 1,
        overflow: "hidden",
        borderRadius: widthPixel(14),
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.light_gray,
    },
    card_empty: {
        flex: 1,
        borderRadius: widthPixel(14),
        borderWidth: 1,
        borderColor: colors.light_gray,
        borderStyle: "dashed",
        backgroundColor: colors.background,
    },
    card_media: {
        flex: 1,
        width: "100%",
        overflow: "hidden",
        backgroundColor: colors.light_gray,
    },
    card_media_fallback: {
        backgroundColor: colors.light_gray,
    },
    card_image: {
        width: "100%",
        height: "100%",
    },
    ad_tag: {
        position: "absolute",
        top: heightPixel(8),
        left: widthPixel(8),
        backgroundColor: "rgba(255,255,255,0.92)",
        paddingHorizontal: widthPixel(6),
        paddingVertical: heightPixel(3),
        borderRadius: widthPixel(5),
        zIndex: 2,
    },
    card_footer: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(10),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(10),
    },
    card_copy: {
        flex: 1,
        gap: heightPixel(2),
        minWidth: 0,
    },
    card_title: {
        lineHeight: heightPixel(18),
    },
    card_cta: {
        flexShrink: 0,
        minWidth: widthPixel(96),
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
