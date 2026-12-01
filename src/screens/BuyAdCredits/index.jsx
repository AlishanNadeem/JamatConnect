import { ActivityIndicator, StyleSheet, View } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import Button from "../../components/Button"
import Icon from "../../components/Icon"
import Row from "../../components/Row"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useBuyAdCreditsController from "./useBuyAdCreditsController"

const QUICK_AMOUNTS = [1, 5, 10, 25]

const BalanceHero = ({ ad_credits }) => (
    <View style={styles.hero_card}>
        <View style={styles.hero_banner}>
            <LinearGradient
                colors={[colors.light_primary, colors.dark_primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
            />
            <Icon
                name="ticket"
                size={56}
                space
                rounded="half"
                background={colors.white}
                color={colors.primary}
            />
            <Text size={14} weight="semibold" color={colors.lightest_primary}>
                Account balance
            </Text>
            <Text size={42} weight="bold" color={colors.white}>
                {ad_credits}
            </Text>
            <Text size={13} align="center" color={colors.lightest_primary}>
                Credits stay on your account and work across every business you own.
            </Text>
        </View>
    </View>
)

const QuantityCard = ({ quantity, onDecrement, onIncrement, onSelect }) => (
    <View style={styles.card}>
        <Text size={12} weight="semibold" color={colors.gray} style={styles.section_label}>
            HOW MANY CREDITS?
        </Text>

        <Row align="center" justify="center" gap={18} style={styles.stepper_row}>
            <Touchable onPress={onDecrement} style={styles.step_btn}>
                <Icon name="minus" size={22} color={colors.primary} />
            </Touchable>
            <View style={styles.qty_display}>
                <Text size={36} weight="bold" color={colors.primary} align="center">
                    {quantity || "0"}
                </Text>
                <Text size={12} color={colors.gray} align="center">
                    {Number(quantity) === 1 ? "credit" : "credits"}
                </Text>
            </View>
            <Touchable onPress={onIncrement} style={styles.step_btn}>
                <Icon name="plus" size={22} color={colors.primary} />
            </Touchable>
        </Row>

        <Row gap={8} style={styles.chip_row}>
            {QUICK_AMOUNTS.map((amount) => {
                const selected = Number(quantity) === amount
                return (
                    <Touchable
                        key={amount}
                        onPress={() => onSelect(amount)}
                        style={[styles.chip, selected && styles.chip_selected]}
                    >
                        <Text
                            size={13}
                            weight="semibold"
                            color={selected ? colors.white : colors.primary}
                            align="center"
                        >
                            {amount}
                        </Text>
                    </Touchable>
                )
            })}
        </Row>
    </View>
)

const SummaryCard = ({ quantity, unit_price_label, total_label }) => (
    <View style={styles.card}>
        <Text size={12} weight="semibold" color={colors.gray} style={styles.section_label}>
            ORDER SUMMARY
        </Text>
        <Row justify="space-between" align="center">
            <Text size={14} color={colors.gray}>
                {quantity || 0} × {unit_price_label}
            </Text>
            <Text size={14} weight="semibold">
                {total_label}
            </Text>
        </Row>
        <View style={styles.divider} />
        <Row justify="space-between" align="center">
            <Text size={16} weight="bold">
                Total due
            </Text>
            <Text size={22} weight="bold" color={colors.primary}>
                {total_label}
            </Text>
        </Row>
    </View>
)

const InfoCard = () => (
    <View style={styles.card}>
        <Text size={12} weight="semibold" color={colors.gray} style={styles.section_label}>
            HOW CREDITS WORK
        </Text>
        {[
            "1 credit posts one extra live special for 30 days.",
            "The first live special on each business is free.",
            "Credits are spent when posted and are not refunded if you deactivate.",
        ].map((line) => (
            <Row key={line} gap={10} align="flex-start" style={styles.info_row}>
                <Icon
                    name="circle-check"
                    size={18}
                    color={colors.primary}
                />
                <Text size={13} color={colors.gray} style={styles.info_text}>
                    {line}
                </Text>
            </Row>
        ))}
    </View>
)

const BuyAdCredits = () => {
    const { values, functions } = useBuyAdCreditsController()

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
        <PrimaryLayout scrollable header>
            <View style={styles.container}>
                <BalanceHero ad_credits={values.ad_credits} />
                <QuantityCard
                    quantity={values.quantity}
                    onDecrement={functions.decrement}
                    onIncrement={functions.increment}
                    onSelect={functions.selectQuantity}
                />
                <SummaryCard
                    quantity={values.quantity}
                    unit_price_label={values.unit_price_label}
                    total_label={values.total_label}
                />
                <Button loading={values.is_paying} onPress={functions.onPay}>
                    Pay {values.total_label}
                </Button>
                <InfoCard />
            </View>
        </PrimaryLayout>
    )
}

export default BuyAdCredits

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    container: {
        gap: heightPixel(16),
        paddingTop: heightPixel(4),
        paddingBottom: heightPixel(24),
    },
    hero_card: {
        borderRadius: heightPixel(24),
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        overflow: "hidden",
        backgroundColor: colors.white,
    },
    hero_banner: {
        alignItems: "center",
        backgroundColor: colors.primary,
        gap: heightPixel(8),
        paddingVertical: heightPixel(28),
        paddingHorizontal: widthPixel(24),
    },
    card: {
        gap: heightPixel(14),
        paddingVertical: heightPixel(20),
        paddingHorizontal: widthPixel(20),
        borderRadius: heightPixel(20),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
    section_label: {
        letterSpacing: widthPixel(1.4),
    },
    stepper_row: {
        paddingVertical: heightPixel(6),
    },
    step_btn: {
        width: widthPixel(48),
        height: widthPixel(48),
        borderRadius: widthPixel(24),
        borderWidth: 1.5,
        borderColor: colors.primary,
        backgroundColor: colors.lightest_primary,
        alignItems: "center",
        justifyContent: "center",
    },
    qty_display: {
        minWidth: widthPixel(96),
        gap: heightPixel(2),
    },
    chip_row: {
        flexWrap: "wrap",
    },
    chip: {
        flexGrow: 1,
        minWidth: widthPixel(64),
        paddingVertical: heightPixel(10),
        borderRadius: widthPixel(12),
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: colors.white,
    },
    chip_selected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    divider: {
        height: heightPixel(1),
        backgroundColor: colors.light_gray,
    },
    info_row: {
        paddingRight: widthPixel(4),
    },
    info_text: {
        flex: 1,
        lineHeight: heightPixel(18),
    },
})
