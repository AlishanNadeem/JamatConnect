import { AccessibilityInfo, ActivityIndicator, StyleSheet, View } from "react-native"
import { useEffect, useState } from "react"
import dayjs from "dayjs"
import LinearGradient from "react-native-linear-gradient"
import { useSelector } from "react-redux"
import Icon from "../../components/Icon"
import Row from "../../components/Row"
import Skeleton from "../../components/Skeleton"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import SponsoredBillboard from "../../components/SponsoredBillboard"
import { APP_NAME } from "../../config/env"
import Avatar from "../../components/Avatar"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { getGreeting } from "../../helpers/general"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import { selectUser } from "../../redux/selectors"
import useHomeController from "./useHomeController"

const GreetingCard = ({ user }) => {

    const member_since = formatDate(user?.createdAt)

    return (
        <View style={styles.card}>
            <LinearGradient
                colors={[colors.dark_primary, colors.primary, colors.light_primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
            />
            <View style={styles.circle_one} />
            <View style={styles.circle_two} />
            <View style={styles.circle_three} />

            <Row align="center" gap={14} style={styles.content}>
                <View style={styles.avatar}>
                    <Avatar
                        source={{ uri: user?.image_url }}
                        name={user?.name}
                        size={64}
                        border={colors.white}
                    />
                </View>
                <View style={styles.text_block}>
                    <Text size={13} weight="semibold" color={colors.lightest_primary}>
                        {getGreeting()}
                    </Text>
                    <Text size={20} weight="bold" color={colors.white} lines={1}>
                        {user?.name || "Guest"}
                    </Text>
                    {member_since ? (
                        <Row align="center" gap={6} style={styles.member_row}>
                            <Icon name="calendar" size={14} color={colors.lightest_primary} />
                            <Text size={12} color={colors.lightest_primary}>
                                Member since {member_since}
                            </Text>
                        </Row>
                    ) : null}
                </View>
            </Row>
        </View>
    )
}

const COUNT_UP_DURATION = 800

// Animates from 0 up to `value` with an ease-out curve.
const CountUp = ({ value, ...props }) => {

    const [display, setDisplay] = useState(0)

    useEffect(() => {

        if (typeof value !== "number") return

        let frame = null
        let cancelled = false

        AccessibilityInfo.isReduceMotionEnabled().then((reduce_motion) => {

            if (cancelled) return

            if (reduce_motion || value === 0) {
                setDisplay(value)
                return
            }

            const start = Date.now()

            const tick = () => {
                const progress = Math.min(1, (Date.now() - start) / COUNT_UP_DURATION)
                const eased = 1 - Math.pow(1 - progress, 3)
                setDisplay(Math.round(value * eased))
                if (progress < 1) frame = requestAnimationFrame(tick)
            }

            setDisplay(0)
            frame = requestAnimationFrame(tick)
        })

        return () => {
            cancelled = true
            if (frame) cancelAnimationFrame(frame)
        }

    }, [value])

    return (
        <Text {...props}>
            {typeof value === "number" ? display : "–"}
        </Text>
    )
}

const plural = (count, one, many) => (count === 1 ? one : many)

// Matches prototype .dtile: icon on top, label + count below, compact min-height card.
const DashboardTile = ({ icon, label, count, caption, loading, onPress }) => (
    <Row align="flex-start" justify="space-between" gap={6} onPress={onPress} style={styles.tile}>
        <View style={styles.tile_icon}>
            <Icon name={icon} size={18} color={colors.primary} />
        </View>
        <View style={styles.tile_text}>
            <Text size={14} weight="bold" lines={1}>
                {label}
            </Text>
            {loading ? (
                <Skeleton width="55%" style={styles.line_skeleton} />
            ) : (
                <Text size={11} color={colors.gray} lines={1}>
                    <CountUp value={count} size={11} color={colors.gray} />
                    {" "}{caption}
                </Text>
            )}
        </View>
    </Row>
)

const DashboardTiles = ({ counts, loading, functions }) => {

    // Captions match the prototype home dashboard copy.
    const tiles = [
        {
            key: "specials",
            icon: "tag",
            label: "Specials",
            count: counts.specials,
            caption: plural(counts.specials, "deal near you", "deals near you"),
            onPress: functions.onViewAllSpecials,
        },
        {
            key: "businesses",
            icon: "store",
            label: "Businesses",
            count: counts.businesses,
            caption: "nearby",
            onPress: functions.onViewAllBusinesses,
        },
        {
            key: "jobs",
            icon: "briefcase",
            label: "Jobs",
            count: counts.jobs,
            caption: plural(counts.jobs, "role", "roles"),
            onPress: functions.onViewAllJobs,
        },
        {
            key: "listings",
            icon: "shopping-bag",
            label: "Marketplace",
            count: counts.listings,
            caption: plural(counts.listings, "listing", "listings"),
            onPress: functions.onViewAllListings,
        },
    ]

    return (
        <View style={styles.tiles}>
            {[tiles.slice(0, 2), tiles.slice(2, 4)].map((row, index) => (
                <Row key={index} gap={widthPixel(10)}>
                    {row.map(({ key, ...tile }) => (
                        <DashboardTile key={key} {...tile} loading={loading} />
                    ))}
                </Row>
            ))}
        </View>
    )
}

const CommunityCard = ({ onPress }) => (
    <View style={styles.community_card}>
        <LinearGradient
            colors={[colors.dark_primary, colors.primary, colors.light_primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
        />
        <View style={styles.community_circle_one} />
        <View style={styles.community_circle_two} />
        <View style={styles.community_circle_three} />

        <Row align="center" gap={14} style={styles.community_top}>
            <View style={styles.community_icon}>
                <Icon
                    name="users"
                    size={44}
                    space
                    rounded="half"
                    background={colors.white}
                    color={colors.primary}
                />
            </View>
            <View style={styles.community_text}>
                <Text size={12} weight="semibold" color={colors.lightest_primary}>
                    Referrals
                </Text>
                <Text size={18} weight="bold" color={colors.white} lines={2}>
                    Help our community grow
                </Text>
            </View>
        </Row>

        <Text size={13} color={colors.lightest_primary}>
            Invite friends and family to join {APP_NAME} and strengthen our community together.
        </Text>

        <Row align="center" justify="space-between" onPress={onPress} style={styles.community_action}>
            <Text size={14} weight="semibold" color={colors.primary}>
                Invite Friends
            </Text>
            <View style={styles.community_action_icon}>
                <Icon name="arrow-right" size={16} color={colors.white} />
            </View>
        </Row>
    </View>
)

const CATEGORY_PREVIEW_COUNT = 6

// Full-width tile that opens the Categories screen, with a preview of the category names.
const BrowseCategoriesTile = ({ categories, loading, onPress }) => {

    const names = categories
        .map((category) => category?.name)
        .filter(Boolean)
        .slice(0, CATEGORY_PREVIEW_COUNT)
        .join(", ")

    const caption = names || "Explore businesses by category"

    return (
        <Row align="center" gap={12} onPress={onPress} style={styles.browse_tile}>
            <Icon
                name="layout-grid"
                size={40}
                space
                rounded="half"
                background={colors.light_danger}
                color={colors.danger}
            />
            <View style={styles.browse_tile_text}>
                <Text size={14} weight="bold" lines={1}>
                    Browse Categories
                </Text>
                {loading && !names ? (
                    <Skeleton width="70%" style={styles.line_skeleton} />
                ) : (
                    <Text size={12} color={colors.gray} lines={1}>
                        {caption}
                    </Text>
                )}
            </View>
            <Icon name="chevron-right" size={18} color={colors.gray} />
        </Row>
    )
}

const BulletinTile = ({ count, loading, onPress }) => {
    const month = dayjs().format("MMMM")
    const caption = loading
        ? "Loading this month's ads…"
        : typeof count === "number"
            ? `${count} ad${count === 1 ? "" : "s"} from local businesses`
            : "Monthly member deals"

    return (
        <Touchable onPress={onPress} style={styles.bulletin_tile}>
            <LinearGradient
                colors={[colors.dark_primary, colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <Row align="center" gap={12}>
                <Icon
                    name="book-open"
                    size={40}
                    space
                    rounded="half"
                    background="rgba(255,255,255,0.16)"
                    color={colors.white}
                />
                <View style={styles.browse_tile_text}>
                    <Row align="center" gap={8}>
                        <Text size={14} weight="bold" color={colors.white} lines={1} style={styles.bulletin_title}>
                            {month} Bulletin
                        </Text>
                        <View style={styles.new_badge}>
                            <Text size={9} weight="bold" color={colors.white}>
                                NEW
                            </Text>
                        </View>
                    </Row>
                    {loading ? (
                        <Skeleton width="70%" style={styles.line_skeleton} />
                    ) : (
                        <Text size={12} color="rgba(255,255,255,0.8)" lines={1}>
                            {caption}
                        </Text>
                    )}
                </View>
                <Icon name="chevron-right" size={18} color={colors.white} />
            </Row>
        </Touchable>
    )
}

const LocationChip = ({ label, status, loading, onPress }) => {
    const is_ready = status === "ready" && Boolean(label)
    const needs_action = status === "denied" || status === "error"

    const title = loading
        ? "Finding location…"
        : is_ready
            ? label
            : status === "denied"
                ? "Enable location"
                : status === "error"
                    ? "Retry location"
                    : "Current location"

    return (
        <Row align="center" gap={6} onPress={onPress} style={styles.location_chip}>
            <View style={styles.location_leading}>
                {loading ? (
                    <ActivityIndicator
                        size="small"
                        color={colors.primary}
                        style={styles.location_spinner}
                    />
                ) : (
                    <Icon name="map-pin" size={14} color={colors.primary} />
                )}
            </View>
            <Text size={12} weight="semibold" color={colors.primary} lines={1} style={styles.location_text}>
                {title}
            </Text>
            {needs_action ? (
                <View style={styles.location_trailing}>
                    <Icon name="chevron-right" size={12} color={colors.primary} />
                </View>
            ) : null}
        </Row>
    )
}

const Home = () => {

    const user = useSelector(selectUser)
    const { values, functions } = useHomeController()

    return (
        <PrimaryLayout bottom_tab header scrollable>
            <View style={styles.container}>
                {/* Greeting card hidden for now */}
                {/* <GreetingCard user={user} /> */}
                <LocationChip
                    label={values.location_label}
                    status={values.location_status}
                    loading={values.location_loading}
                    onPress={functions.onLocationPress}
                />
                {values.billboards_loading ? (
                    <Skeleton tone="green" height={heightPixel(122)} radius={widthPixel(14)} />
                ) : (
                    <SponsoredBillboard
                        billboards={values.billboards}
                        onPress={functions.onBillboardPress}
                    />
                )}
                <DashboardTiles counts={values.counts} loading={values.counts_loading} functions={functions} />
                <BulletinTile
                    count={values.counts.specials}
                    loading={values.counts_loading}
                    onPress={functions.onViewBulletin}
                />
                <BrowseCategoriesTile
                    categories={values.categories}
                    loading={values.categories_loading}
                    onPress={functions.onViewAllCategories}
                />
                {/* Referral card hidden for now */}
                {/* <CommunityCard onPress={functions.onGrowCommunity} /> */}
            </View>
        </PrimaryLayout>
    )
}

export default Home

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(12),
        paddingTop: heightPixel(8),
    },
    location_chip: {
        width: "auto",
        alignSelf: "flex-start",
        maxWidth: "100%",
        height: heightPixel(32),
        paddingLeft: widthPixel(10),
        paddingRight: widthPixel(12),
        borderRadius: heightPixel(999),
        backgroundColor: colors.lightest_primary,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(28, 111, 56, 0.16)",
    },
    location_leading: {
        width: heightPixel(14),
        height: heightPixel(14),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
    },
    location_spinner: {
        transform: [{ scale: 0.7 }],
    },
    location_text: {
        flexShrink: 1,
        lineHeight: heightPixel(16),
    },
    location_trailing: {
        width: widthPixel(12),
        height: heightPixel(12),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    tiles: {
        gap: heightPixel(10),
    },
    // With the default 10px bar, matches the height of a 12-size text line so the tile does not resize.
    line_skeleton: {
        marginVertical: heightPixel(3.5),
    },
    tile: {
        flex: 1,
        flexBasis: 0,
        width: "auto",
        minHeight: heightPixel(80),
        flexDirection: "column",
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        borderRadius: widthPixel(14),
        paddingHorizontal: widthPixel(13),
        paddingVertical: heightPixel(12),
    },
    tile_icon: {
        width: heightPixel(34),
        height: heightPixel(34),
        borderRadius: widthPixel(10),
        backgroundColor: colors.lightest_primary,
        alignItems: "center",
        justifyContent: "center",
    },
    tile_text: {
        gap: heightPixel(1),
    },
    browse_tile: {
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        borderRadius: widthPixel(16),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(14),
    },
    browse_tile_text: {
        flex: 1,
        gap: heightPixel(2),
    },
    bulletin_tile: {
        borderRadius: widthPixel(16),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(14),
        overflow: "hidden",
        backgroundColor: colors.primary,
    },
    bulletin_title: {
        flexShrink: 1,
    },
    new_badge: {
        backgroundColor: colors.accent,
        borderRadius: heightPixel(4),
        paddingHorizontal: widthPixel(6),
        paddingVertical: heightPixel(2),
    },
    card: {
        position: "relative",
        paddingHorizontal: widthPixel(16),
        paddingVertical: heightPixel(18),
        borderRadius: heightPixel(20),
        overflow: "hidden",
        backgroundColor: colors.primary,
    },
    avatar: {
        flexShrink: 0,
    },
    circle_one: {
        position: "absolute",
        top: heightPixel(-24),
        right: widthPixel(-24),
        width: widthPixel(100),
        height: widthPixel(100),
        borderRadius: widthPixel(50),
        backgroundColor: "rgba(255, 255, 255, 0.1)",
    },
    circle_two: {
        position: "absolute",
        bottom: heightPixel(-32),
        left: widthPixel(-20),
        width: widthPixel(80),
        height: widthPixel(80),
        borderRadius: widthPixel(40),
        backgroundColor: "rgba(255, 255, 255, 0.08)",
    },
    circle_three: {
        position: "absolute",
        top: heightPixel(20),
        right: widthPixel(60),
        width: widthPixel(36),
        height: widthPixel(36),
        borderRadius: widthPixel(18),
        backgroundColor: "rgba(255, 255, 255, 0.12)",
    },
    community_card: {
        position: "relative",
        gap: heightPixel(14),
        paddingHorizontal: widthPixel(16),
        paddingVertical: heightPixel(18),
        borderRadius: heightPixel(20),
        overflow: "hidden",
        backgroundColor: colors.primary,
    },
    community_circle_one: {
        position: "absolute",
        top: heightPixel(-28),
        right: widthPixel(-18),
        width: widthPixel(110),
        height: widthPixel(110),
        borderRadius: widthPixel(55),
        backgroundColor: "rgba(255, 255, 255, 0.1)",
    },
    community_circle_two: {
        position: "absolute",
        bottom: heightPixel(-36),
        left: widthPixel(-22),
        width: widthPixel(88),
        height: widthPixel(88),
        borderRadius: widthPixel(44),
        backgroundColor: "rgba(255, 255, 255, 0.08)",
    },
    community_circle_three: {
        position: "absolute",
        top: heightPixel(52),
        right: widthPixel(72),
        width: widthPixel(28),
        height: widthPixel(28),
        borderRadius: widthPixel(14),
        backgroundColor: "rgba(255, 255, 255, 0.12)",
    },
    community_top: {
        width: "100%",
    },
    community_icon: {
        flexShrink: 0,
    },
    community_text: {
        flex: 1,
        gap: heightPixel(2),
    },
    community_action: {
        width: "100%",
        paddingLeft: widthPixel(16),
        paddingRight: widthPixel(8),
        paddingVertical: heightPixel(8),
        borderRadius: heightPixel(14),
        backgroundColor: colors.white,
    },
    community_action_icon: {
        width: heightPixel(32),
        height: heightPixel(32),
        borderRadius: heightPixel(16),
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        width: "100%",
    },
    text_block: {
        flex: 1,
        gap: heightPixel(4),
    },
    member_row: {
        width: "auto",
        marginTop: heightPixel(2),
    },
})
