import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Text from "../Text"
import Touchable from "../Touchable"

const ServiceCard = ({ data, onPress }) => {
    const {
        name,
        description,
        formatted_price,
        is_active,
    } = data || {}

    const muted = is_active === false

    return (
        <Touchable
            onPress={onPress}
            disabled={!onPress}
            style={[styles.container, muted && styles.container_muted]}
        >
            <View style={styles.body}>
                <View style={styles.header}>
                    <Text size={14} weight="semibold" lines={1} style={styles.name}>
                        {name}
                    </Text>
                    {formatted_price ? (
                        <Text size={14} weight="bold" color={colors.primary} lines={1}>
                            {formatted_price}
                        </Text>
                    ) : null}
                </View>
                {description ? (
                    <Text size={12} color={colors.dark_gray} lines={2} style={styles.description}>
                        {description}
                    </Text>
                ) : null}
                {muted ? (
                    <Text size={11} weight="semibold" color={colors.gray}>
                        Inactive
                    </Text>
                ) : null}
            </View>
        </Touchable>
    )
}

export default memo(ServiceCard)

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderRadius: widthPixel(12),
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(12),
    },
    container_muted: {
        opacity: 0.78,
    },
    body: {
        gap: heightPixel(4),
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: widthPixel(10),
    },
    name: {
        flex: 1,
        minWidth: 0,
    },
    description: {
        lineHeight: heightPixel(17),
    },
})
