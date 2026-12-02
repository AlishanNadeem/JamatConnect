import { useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import Badge from "../../components/Badge"
import Empty from "../../components/Empty"
import Icon from "../../components/Icon"
import Image from "../../components/Image"
import ReviewCard, { Stars } from "../../components/ReviewCard"
import Row from "../../components/Row"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import colors from "../../helpers/colors"
import { GLOBAL_HORIZONTAL_PADDING, heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useMyBusinessDetailsController from "./useMyBusinessDetailsController"

const ABOUT_COLLAPSED_LINES = 3

const STATUS_BANNER = {
    success: {
        background: colors.light_success,
        color: colors.success,
    },
    warning: {
        background: colors.light_warning,
        color: colors.warning,
    },
    danger: {
        background: colors.light_danger,
        color: colors.danger,
    },
}

const ManageTile = ({ icon, background, color, title, onPress }) => (
    <Touchable style={styles.manage_tile} onPress={onPress}>
        <Icon
            name={icon}
            size={38}
            space
            rounded="half"
            background={background}
            color={color}
        />
        <Text size={11} weight="semibold" align="center" lines={2}>
            {title}
        </Text>
    </Touchable>
)

const AboutBlock = ({ description }) => {
    const [expanded, setExpanded] = useState(false)
    // ~3 lines of body copy; shorter blurbs skip the toggle.
    const show_toggle = String(description || "").trim().length > 120

    return (
        <View style={styles.panel_block}>
            <Text size={12} weight="bold" color={colors.gray}>
                About
            </Text>
            <Text
                size={13}
                color={colors.dark_gray}
                lines={expanded || !show_toggle ? undefined : ABOUT_COLLAPSED_LINES}
                style={styles.about_text}
            >
                {description}
            </Text>
            {show_toggle ? (
                <Text
                    size={12}
                    weight="semibold"
                    color={colors.primary}
                    onPress={() => setExpanded((prev) => !prev)}
                >
                    {expanded ? "View less" : "View more"}
                </Text>
            ) : null}
        </View>
    )
}

const MyBusinessDetails = () => {

    const { values, functions } = useMyBusinessDetailsController()

    if (values.is_loading) {
        return (
            <PrimaryLayout header>
                <View style={styles.loader}>
                    <ActivityIndicator color={colors.primary} size="large" />
                </View>
            </PrimaryLayout>
        )
    }

    if (values.is_error) {
        return (
            <PrimaryLayout header>
                <Empty
                    title="Something Went Wrong"
                    description="Unable to load this business. Please try again."
                />
            </PrimaryLayout>
        )
    }

    const banner = STATUS_BANNER[values.status_theme.mode] ?? STATUS_BANNER.warning

    return (
        <PrimaryLayout scrollable header padding_horizontal={false}>
            <View style={styles.hero}>
                <Image source={{ uri: values.image_url }} style={styles.cover_image} />
                <LinearGradient
                    colors={["rgba(0,0,0,0.15)", "rgba(0,0,0,0.62)"]}
                    style={styles.cover_overlay}
                />
                <Row align="center" gap={6} style={styles.hero_badges}>
                    <Badge
                        type="dot"
                        label={values.active ? "Active" : "Inactive"}
                        mode={values.active ? "success" : "muted"}
                    />
                    {values.status ? (
                        <Badge
                            type="dot"
                            label={values.status_theme.label}
                            mode={values.status_theme.mode}
                        />
                    ) : null}
                </Row>
                <View style={styles.hero_logo}>
                    <Icon
                        rounded="half"
                        source={{ uri: values.logo_url }}
                        size={48}
                        resize="cover"
                        background={colors.white}
                    />
                </View>
            </View>

            <View style={styles.body}>
                <View style={styles.identity}>
                    <Row align="center" gap={6} style={styles.name_row}>
                        <Text size={18} weight="bold" lines={1} style={styles.name}>
                            {values.name}
                        </Text>
                        {values.verified ? (
                            <Icon name="badge-check" size={16} color={colors.primary} />
                        ) : null}
                    </Row>

                    <Row align="center" gap={6} style={styles.meta_bits}>
                        {values.category?.name ? (
                            <Text size={12} color={colors.gray} lines={1}>
                                {values.category.name}
                            </Text>
                        ) : null}
                        {values.category?.name && values.today_status ? (
                            <Text size={12} color={colors.gray}>·</Text>
                        ) : null}
                        {values.today_status ? (
                            <Row align="center" gap={5} style={styles.open_status}>
                                <View
                                    style={[
                                        styles.open_dot,
                                        { backgroundColor: values.today_status.color },
                                    ]}
                                />
                                <Text size={12} weight="semibold" color={values.today_status.color}>
                                    {values.today_status.label}
                                </Text>
                                {values.today_status.subtitle ? (
                                    <Text size={12} color={colors.gray} lines={1}>
                                        · {values.today_status.subtitle}
                                    </Text>
                                ) : null}
                            </Row>
                        ) : null}
                    </Row>

                    <Row align="center" justify="space-between" style={styles.meta_row}>
                        <Row align="center" gap={5} style={styles.rating_row}>
                            <Text size={12} weight="bold">
                                {values.rating_average}
                            </Text>
                            <Stars rating={Math.round(Number(values.rating_average))} size={11} />
                            <Text size={11} color={colors.gray}>
                                ({values.review_count})
                            </Text>
                        </Row>
                        <Row align="center" gap={12} style={styles.stats_inline}>
                            {values.stats.map((stat) => (
                                <Row key={stat.key} align="center" gap={4} style={styles.stat_chip}>
                                    <Icon name={stat.icon} size={13} color={colors.primary} />
                                    <Text size={12} weight="semibold" color={colors.primary}>
                                        {stat.value}
                                    </Text>
                                    <Text size={11} color={colors.gray}>
                                        {stat.label}
                                    </Text>
                                </Row>
                            ))}
                        </Row>
                    </Row>
                </View>

                <View style={[styles.status_row, { backgroundColor: banner.background }]}>
                    <Icon
                        name={values.status === "approved" ? "circle-check" : values.status === "rejected" ? "circle-x" : "clock"}
                        size={18}
                        color={banner.color}
                    />
                    <Text size={12} weight="semibold" color={banner.color} style={styles.status_text} lines={1}>
                        {values.status_theme.label}
                        {values.active ? "" : " · Inactive"}
                    </Text>
                    <Touchable onPress={functions.onToggleActive} disabled={values.is_toggling}>
                        <Text size={12} weight="bold" color={colors.primary}>
                            {values.is_toggling
                                ? "…"
                                : values.active
                                    ? "Deactivate"
                                    : "Activate"}
                        </Text>
                    </Touchable>
                </View>

                <View style={styles.manage_grid}>
                    {values.manage_actions.map((action) => (
                        <ManageTile
                            key={action.key}
                            icon={action.icon}
                            background={action.background}
                            color={action.color}
                            title={action.title}
                            onPress={functions.action_handlers[action.onPress]}
                        />
                    ))}
                </View>

                {(values.description || values.contact_items.length || values.hours.length) ? (
                    <View style={styles.panel}>
                        {values.description ? (
                            <AboutBlock description={values.description} />
                        ) : null}

                        {values.contact_items.length ? (
                            <View style={[styles.panel_block, values.description && styles.panel_block_border]}>
                                {values.contact_items.map((item) => (
                                    <Row
                                        key={item.icon}
                                        align="center"
                                        gap={10}
                                        onPress={item.url ? () => functions.onOpenLink(item.url) : undefined}
                                        style={styles.contact_row}
                                    >
                                        <Icon name={item.icon} size={16} color={colors.primary} />
                                        <Text size={13} lines={1} style={styles.contact_label}>
                                            {item.label}
                                        </Text>
                                        {item.url ? (
                                            <Icon name="chevron-right" size={14} color={colors.gray} />
                                        ) : null}
                                    </Row>
                                ))}
                            </View>
                        ) : null}

                        {values.hours.length ? (
                            <View style={[
                                styles.panel_block,
                                (values.description || values.contact_items.length) && styles.panel_block_border,
                            ]}>
                                <Text size={12} weight="bold" color={colors.gray}>
                                    Hours
                                </Text>
                                {values.hours.map((hour) => {
                                    const is_today = hour.day === values.today
                                    return (
                                        <Row
                                            key={hour.day}
                                            align="center"
                                            justify="space-between"
                                            style={styles.hour_row}
                                        >
                                            <Text
                                                size={12}
                                                weight={is_today ? "bold" : "regular"}
                                                capitalize
                                                color={is_today ? colors.primary : colors.dark_gray}
                                            >
                                                {hour.day.slice(0, 3)}
                                            </Text>
                                            <Text
                                                size={12}
                                                weight={is_today ? "semibold" : "regular"}
                                                color={hour.closed ? colors.danger : colors.dark_gray}
                                            >
                                                {hour.closed ? "Closed" : `${hour.open}–${hour.close}`}
                                            </Text>
                                        </Row>
                                    )
                                })}
                            </View>
                        ) : null}
                    </View>
                ) : null}

                {values.review_count ? (
                    <View style={styles.panel}>
                        <Row align="center" justify="space-between" style={styles.panel_header}>
                            <Text size={14} weight="bold">
                                Reviews
                            </Text>
                            {values.review_count > values.preview_reviews.length ? (
                                <Text
                                    size={12}
                                    weight="semibold"
                                    color={colors.primary}
                                    onPress={functions.onViewAllReviews}
                                >
                                    View all
                                </Text>
                            ) : null}
                        </Row>
                        <View style={styles.reviews_list}>
                            {values.preview_reviews.map((review) => (
                                <ReviewCard key={review.id} data={review} background={colors.background} />
                            ))}
                        </View>
                    </View>
                ) : null}
            </View>
        </PrimaryLayout>
    )
}

export default MyBusinessDetails

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: heightPixel(80),
    },
    hero: {
        position: "relative",
        height: heightPixel(132),
        backgroundColor: colors.dark_primary,
    },
    cover_image: {
        width: "100%",
        height: "100%",
    },
    cover_overlay: {
        ...StyleSheet.absoluteFillObject,
    },
    hero_badges: {
        position: "absolute",
        top: heightPixel(10),
        right: widthPixel(14),
        width: "auto",
    },
    hero_logo: {
        position: "absolute",
        left: GLOBAL_HORIZONTAL_PADDING,
        bottom: heightPixel(-18),
        padding: heightPixel(3),
        borderRadius: heightPixel(14),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
    body: {
        paddingHorizontal: GLOBAL_HORIZONTAL_PADDING,
        paddingTop: heightPixel(26),
        paddingBottom: heightPixel(24),
        gap: heightPixel(10),
    },
    identity: {
        gap: heightPixel(4),
    },
    name_row: {
        width: "auto",
        maxWidth: "100%",
    },
    name: {
        flexShrink: 1,
    },
    meta_bits: {
        width: "auto",
        maxWidth: "100%",
        flexWrap: "wrap",
    },
    open_status: {
        width: "auto",
        flexShrink: 1,
    },
    open_dot: {
        width: heightPixel(6),
        height: heightPixel(6),
        borderRadius: heightPixel(3),
    },
    meta_row: {
        marginTop: heightPixel(4),
    },
    rating_row: {
        width: "auto",
    },
    stats_inline: {
        width: "auto",
    },
    stat_chip: {
        width: "auto",
    },
    status_row: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(8),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(10),
        borderRadius: heightPixel(12),
    },
    status_text: {
        flex: 1,
    },
    panel: {
        borderRadius: heightPixel(14),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        overflow: "hidden",
    },
    manage_grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: widthPixel(9),
    },
    manage_tile: {
        width: "31.6%",
        alignItems: "center",
        gap: heightPixel(7),
        paddingHorizontal: widthPixel(4),
        paddingVertical: heightPixel(12),
        borderRadius: heightPixel(12),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
    panel_block: {
        gap: heightPixel(6),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(12),
    },
    panel_block_border: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.light_gray,
    },
    panel_header: {
        paddingHorizontal: widthPixel(12),
        paddingTop: heightPixel(12),
        paddingBottom: heightPixel(4),
    },
    about_text: {
        lineHeight: heightPixel(18),
    },
    contact_row: {
        width: "100%",
        paddingVertical: heightPixel(4),
    },
    contact_label: {
        flex: 1,
    },
    hour_row: {
        paddingVertical: heightPixel(3),
    },
    reviews_list: {
        gap: heightPixel(8),
        paddingHorizontal: widthPixel(12),
        paddingBottom: heightPixel(12),
    },
})
