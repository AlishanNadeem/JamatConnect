import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { GLOBAL_HORIZONTAL_PADDING, heightPixel, SCREEN_WIDTH, widthPixel } from "../../helpers/metrics"
import Image from "../Image"
import Text from "../Text"
import Touchable from "../Touchable"

const CARD_GAP = widthPixel(10)
const MARKETPLACE_CARD_WIDTH = (SCREEN_WIDTH - (GLOBAL_HORIZONTAL_PADDING * 2) - CARD_GAP) / 2

const MarketplaceCard = ({ data, onPress }) => {

    const {
        name,
        formatted_price,
        category,
        image_url,
        createdAt,
    } = data

    const posted_at = formatDate(createdAt, { show_time_ago: true })
    const meta = [category?.name, posted_at].filter(Boolean).join(" · ")

    return (
        <Touchable onPress={onPress} style={styles.container}>
            <Image
                source={{ uri: image_url }}
                style={styles.image}
                resize="cover"
            />
            <View style={styles.content}>
                {formatted_price ? (
                    <Text weight="bold" size={14} lines={1}>
                        {formatted_price}
                    </Text>
                ) : null}
                <Text size={12} lines={2} style={styles.name}>
                    {name}
                </Text>
                {meta ? (
                    <Text size={10} color={colors.gray} lines={1}>
                        {meta}
                    </Text>
                ) : null}
            </View>
        </Touchable>
    )
}

export default memo(MarketplaceCard)

const styles = StyleSheet.create({
    container: {
        width: MARKETPLACE_CARD_WIDTH,
        borderRadius: heightPixel(12),
        backgroundColor: colors.white,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: heightPixel(96),
        backgroundColor: colors.background,
    },
    content: {
        gap: heightPixel(3),
        paddingHorizontal: widthPixel(8),
        paddingTop: heightPixel(8),
        paddingBottom: heightPixel(9),
    },
    name: {
        lineHeight: heightPixel(16),
    },
})
