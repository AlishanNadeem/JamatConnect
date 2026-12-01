import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { getLocationLabel } from "../../helpers/general"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Badge from "../Badge"
import Icon from "../Icon"
import Image from "../Image"
import Row from "../Row"
import Text from "../Text"
import Touchable from "../Touchable"

const STATUS_THEME = {
    approved: {
        mode: "success",
        label: "Approved",
    },
    pending: {
        mode: "warning",
        label: "Pending",
    },
    rejected: {
        mode: "danger",
        label: "Rejected",
    },
}

const MyBusinessCard = ({ data, onPress }) => {

    const {
        name,
        category,
        address,
        image_url,
        logo_url,
        status,
        verified,
        active,
    } = data

    const status_theme = STATUS_THEME[status] ?? STATUS_THEME.pending
    const location_label = getLocationLabel({ address })
    const thumb_url = logo_url || image_url
    const meta = [
        category?.name,
        location_label,
        !active ? "Inactive" : null,
    ].filter(Boolean).join(" · ")

    return (
        <Touchable onPress={onPress} style={styles.container}>
            <Image source={{ uri: thumb_url }} style={styles.thumb} resize="cover" />

            <View style={styles.content}>
                <Row align="center" gap={4} style={styles.name_row}>
                    <Text size={14} weight="semibold" lines={1} style={styles.name}>
                        {name}
                    </Text>
                    {verified ? (
                        <Icon name="badge-check" size={14} color={colors.primary} />
                    ) : null}
                </Row>

                {meta ? (
                    <Text size={11} color={colors.gray} lines={1}>
                        {meta}
                    </Text>
                ) : null}
            </View>

            <Badge
                type="dot"
                label={status_theme.label}
                mode={status_theme.mode}
                style={styles.status}
            />
        </Touchable>
    )
}

export default memo(MyBusinessCard)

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
    name_row: {
        width: "auto",
        maxWidth: "100%",
    },
    name: {
        flexShrink: 1,
    },
    status: {
        flexShrink: 0,
        paddingHorizontal: widthPixel(8),
        paddingVertical: heightPixel(4),
    },
})
