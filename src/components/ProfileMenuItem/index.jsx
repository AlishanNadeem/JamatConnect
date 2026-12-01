import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"

const THEME = {
    default: {
        color: colors.primary,
        text_color: colors.black,
    },
    danger: {
        color: colors.danger,
        text_color: colors.danger,
    },
}

// Slim settings-style row: plain line icon, medium label, small chevron.
export const MENU_ICON_SIZE = 20
export const MENU_ROW_PADDING = 16
export const MENU_ROW_GAP = 14

const ProfileMenuItem = ({ icon, label, badge, value, onPress, arrow = true, color = "default" }) => {

    const theme = THEME[color] ?? THEME.default

    return (
        <Row align="center" gap={widthPixel(MENU_ROW_GAP)} onPress={onPress} style={styles.container}>
            <Icon
                name={icon}
                size={MENU_ICON_SIZE}
                color={theme.color}
            />
            <View style={styles.label}>
                <Text
                    size={14}
                    weight="medium"
                    color={theme.text_color}
                    lines={1}
                    style={styles.label_text}
                >
                    {label}
                </Text>
                {badge ? (
                    <View style={styles.badge}>
                        <Text size={10} weight="bold" color={colors.white}>
                            {badge}
                        </Text>
                    </View>
                ) : null}
            </View>
            {value != null && value !== "" ? (
                <Text size={13} weight="semibold" color={colors.primary}>
                    {value}
                </Text>
            ) : null}
            {arrow ? (
                <Icon name="chevron-right" size={16} color={colors.gray} />
            ) : null}
        </Row>
    )
}

export default memo(ProfileMenuItem)

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: widthPixel(MENU_ROW_PADDING),
        paddingVertical: heightPixel(13),
    },
    label: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(8),
    },
    label_text: {
        flexShrink: 1,
    },
    badge: {
        backgroundColor: colors.danger,
        borderRadius: heightPixel(4),
        paddingHorizontal: widthPixel(6),
        paddingVertical: heightPixel(2),
    },
})
