import { ActivityIndicator, StyleSheet, View } from "react-native"
import Button from "../../components/Button"
import Text from "../../components/Text"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useBusinessBillboardController from "./useBusinessBillboardController"

const BusinessBillboard = () => {
    const { values, functions } = useBusinessBillboardController()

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
            <View style={styles.card}>
                <Text size={15} weight="bold">
                    {values.status_title}
                </Text>
                <View style={styles.slots}>
                    {values.slots.map((state, index) => (
                        <View
                            key={index}
                            style={[
                                styles.slot,
                                state === "taken" && styles.slot_taken,
                                state === "mine" && styles.slot_mine,
                                state === "free" && styles.slot_free,
                            ]}
                        />
                    ))}
                </View>
                <Text size={13} color={colors.dark_gray}>
                    {values.status_copy}
                </Text>
            </View>

            <View style={styles.card}>
                <Text size={15} weight="bold">
                    {values.price_label} for {values.duration_days} days
                </Text>
                <Text size={13} color={colors.dark_gray}>
                    Shown on Home and Specials, labelled Sponsored.
                </Text>
                <Text size={13} color={colors.dark_gray}>
                    {values.live_special
                        ? `Uses your live special “${values.live_special.title}”.`
                        : "You need a live special before this business can go on the billboard."}
                </Text>
                <Text size={13} color={colors.dark_gray}>
                    When all 6 slots are taken, you join the waitlist.
                </Text>
            </View>

            <Button
                loading={values.is_paying}
                disabled={values.has_slot}
                onPress={values.live_special || values.has_slot ? functions.onGoLive : functions.onPostSpecial}
            >
                {values.button_label}
            </Button>
        </PrimaryLayout>
    )
}

export default BusinessBillboard

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.light_gray,
        borderRadius: widthPixel(14),
        padding: widthPixel(14),
        gap: heightPixel(8),
        marginBottom: heightPixel(12),
    },
    slots: {
        flexDirection: "row",
        gap: widthPixel(6),
        marginVertical: heightPixel(4),
    },
    slot: {
        flex: 1,
        height: heightPixel(8),
        borderRadius: heightPixel(4),
    },
    slot_taken: {
        backgroundColor: colors.primary,
    },
    slot_mine: {
        backgroundColor: colors.danger,
    },
    slot_free: {
        backgroundColor: colors.light_gray,
    },
})
