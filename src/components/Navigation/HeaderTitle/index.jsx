import { memo } from "react"
import { StyleSheet, View } from "react-native"
import images from "../../../assets/images"
import { APP_NAME } from "../../../config/env"
import colors from "../../../helpers/colors"
import { GLOBAL_HORIZONTAL_PADDING, heightPixel, widthPixel } from "../../../helpers/metrics"
import Image from "../../Image"
import Text from "../../Text"

const HeaderTitle = ({ title, type = "primary", has_back_button = false }) => {

    if (type === "logo") {
        return (
            <View style={styles.logo_container}>
                <Image
                    source={images.logo}
                    style={styles.logo}
                    resize="contain"
                />
                <View style={styles.brand_text}>
                    <Text size={20} weight="bold" color={colors.dark_primary}>
                        {APP_NAME}
                    </Text>
                    <Text
                        size={8}
                        weight="semibold"
                        color={colors.dark_primary}
                        style={styles.tagline}
                    >
                        TRUST. COMMUNITY. GROWTH.
                    </Text>
                </View>
            </View>
        )
    }

    return (
        <Text
            size={20}
            weight="semibold"
            style={has_back_button ? styles.title_with_back : undefined}
        >
            {title}
        </Text>
    )

}

export default memo(HeaderTitle)

const styles = StyleSheet.create({
    logo_container: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(10),
    },
    logo: {
        width: heightPixel(44),
        height: heightPixel(44),
    },
    brand_text: {
        gap: heightPixel(2),
    },
    tagline: {
        letterSpacing: 1.4,
    },
    title_with_back: {
        paddingLeft: GLOBAL_HORIZONTAL_PADDING / 2,
    },
})
