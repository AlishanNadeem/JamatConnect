import { memo } from "react"
import { StyleSheet, View } from "react-native"
import images from "../../assets/images"
import { APP_NAME } from "../../config/env"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Image from "../Image"
import Text from "../Text"

const SIZES = {
    sm: {
        emblem: widthPixel(44),
        name: 18,
        tagline: 8,
        gap: heightPixel(6),
        letter_spacing: 1.4,
    },
    md: {
        emblem: widthPixel(72),
        name: 22,
        tagline: 10,
        gap: heightPixel(8),
        letter_spacing: 1.6,
    },
    lg: {
        emblem: widthPixel(96),
        name: 24,
        tagline: 11,
        gap: heightPixel(10),
        letter_spacing: 1.8,
    },
}

const BrandMark = ({
    size = "md",
    tone = "dark",
    style,
}) => {
    const scale = SIZES[size] || SIZES.md
    const is_light = tone === "light"
    const text_color = is_light ? colors.white : colors.dark_primary

    return (
        <View style={[styles.container, { gap: scale.gap }, style]}>
            <Image
                source={is_light ? images.logo_white : images.logo}
                style={{ width: scale.emblem, height: scale.emblem }}
                resize="contain"
            />
            <Text
                align="center"
                size={scale.name}
                weight="bold"
                color={text_color}
            >
                {APP_NAME}
            </Text>
            <Text
                align="center"
                size={scale.tagline}
                weight="semibold"
                color={text_color}
                style={{ letterSpacing: scale.letter_spacing }}
            >
                TRUST. COMMUNITY. GROWTH.
            </Text>
        </View>
    )
}

export default memo(BrandMark)

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
    },
})
