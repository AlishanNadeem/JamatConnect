import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Badge from "../Badge"
import Image from "../Image"
import Row from "../Row"
import Text from "../Text"
import Touchable from "../Touchable"

const MyListingCard = ({ data, onPress }) => {

    const {
        name,
        category,
        formatted_price,
        image_url,
        active,
        is_expired,
        expires_at,
    } = data

    const status_label = is_expired ? "Expired" : active ? "Active" : "Inactive"
    const status_mode = is_expired ? "danger" : active ? "success" : "muted"
    const meta = [
        category?.name,
        expires_at ? `Expires ${formatDate(expires_at)}` : null,
    ].filter(Boolean).join(" · ")

    return (
        <Touchable onPress={onPress} style={styles.container}>
            <Image source={{ uri: image_url }} style={styles.thumb} resize="cover" />

            <View style={styles.content}>
                <Text size={14} weight="semibold" lines={1}>
                    {name}
                </Text>

                {formatted_price ? (
                    <Text size={13} weight="bold" color={colors.primary} lines={1}>
                        {formatted_price}
                    </Text>
                ) : null}

                {meta ? (
                    <Text size={11} color={colors.gray} lines={1}>
                        {meta}
                    </Text>
                ) : null}
            </View>

            <Badge
                type="dot"
                label={status_label}
                mode={status_mode}
                style={styles.status}
            />
        </Touchable>
    )
}

export default memo(MyListingCard)

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(12),
        padding: widthPixel(8),
        borderRadius: heightPixel(12),
        backgroundColor: colors.white,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
    },
    thumb: {
        width: heightPixel(72),
        height: heightPixel(72),
        borderRadius: heightPixel(8),
        backgroundColor: colors.background,
        flexShrink: 0,
    },
    content: {
        flex: 1,
        gap: heightPixel(3),
        minWidth: 0,
    },
    status: {
        flexShrink: 0,
        paddingHorizontal: widthPixel(8),
        paddingVertical: heightPixel(4),
    },
})
