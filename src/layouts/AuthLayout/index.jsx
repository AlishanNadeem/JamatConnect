import { memo } from "react"
import { StyleSheet, View } from "react-native"
import BrandMark from "../../components/BrandMark"
import KeyboardAvoidingWrapper from "../../components/KeyboardAvoidingWrapper"
import Text from "../../components/Text"
import colors from "../../helpers/colors"
import { heightPixel } from "../../helpers/metrics"
import PrimaryLayout from "../PrimaryLayout"

const AuthLayout = ({ children, title, subtitle }) => {
    return (
        <PrimaryLayout>
            <KeyboardAvoidingWrapper>
                <View style={styles.inner}>
                    <BrandMark size="md" style={styles.brand} />
                    <View style={styles.content}>
                        <Text align="center" size={30} weight="bold" color={colors.black}>
                            {title}
                        </Text>
                        {subtitle ? (
                            <Text
                                align="center"
                                weight="semibold"
                                color={colors.gray}
                                style={styles.subtitle}
                            >
                                {subtitle}
                            </Text>
                        ) : null}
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
    brand: {
        marginTop: heightPixel(28),
        marginBottom: heightPixel(20),
    },
    content: {
        flex: 1,
        width: "100%",
        alignItems: "center",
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
