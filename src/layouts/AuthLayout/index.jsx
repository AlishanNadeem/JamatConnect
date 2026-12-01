import { memo } from "react"
import { StyleSheet, View } from "react-native"
import images from "../../assets/images"
import Image from "../../components/Image"
import KeyboardAvoidingWrapper from "../../components/KeyboardAvoidingWrapper"
import Text from "../../components/Text"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../PrimaryLayout"

const AuthLayout = ({ children, title, subtitle }) => {
    return (
        <PrimaryLayout>
            <KeyboardAvoidingWrapper>
                <View style={styles.inner}>
                    <View style={styles.logo_container}>
                        <Image
                            source={images.full_logo}
                            style={styles.logo}
                            resize="contain"
                        />
                    </View>
                    <View style={styles.content}>
                        <Text align="center" size={30} weight="bold" color={colors.black}>{title}</Text>
                        {subtitle && <Text align="center" weight="semibold" color={colors.gray} style={styles.subtitle}>{subtitle}</Text>}
                        <View style={styles.children_container}>
                            {children}
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingWrapper>
        </PrimaryLayout>
    )
}

const styles = StyleSheet.create({
    inner: {
        flexGrow: 1,
    },
    logo_container: {
        justifyContent: "center",
        alignItems: "center",
        marginTop: heightPixel(36),
        marginBottom: heightPixel(8),
    },
    logo: {
        width: widthPixel(148),
        height: heightPixel(184),
    },
    content: {
        flex: 1,
        width: "100%",
        alignItems: "center"
    },
    children_container: {
        flexGrow: 1,
        width: "100%",
    },
    subtitle: {
        marginTop: heightPixel(4),
    },
})

export default memo(AuthLayout)