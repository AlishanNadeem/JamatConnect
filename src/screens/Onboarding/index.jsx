import { Animated, StyleSheet, View } from "react-native"
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg"
import images from "../../assets/images"
import Button from "../../components/Button"
import Image from "../../components/Image"
import Text from "../../components/Text"
import { APP_NAME } from "../../config/env"
import colors from "../../helpers/colors"
import { heightPixel, SCREEN_WIDTH, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useOnboardingController from "./useOnboardingController"

const GLOW_SIZE = Math.min(SCREEN_WIDTH * 0.88, widthPixel(340))
const EMBLEM_SIZE = widthPixel(168)

const Onboarding = () => {
    const { values, functions } = useOnboardingController()
    const { animations, insets } = values

    return (
        <PrimaryLayout padding_horizontal={false} top={false}>
            <View style={styles.screen}>
                <View style={styles.glow_wrap} pointerEvents="none">
                    <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
                        <Defs>
                            <RadialGradient id="splashGlow" cx="50%" cy="50%" r="50%">
                                <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.16" />
                                <Stop offset="45%" stopColor={colors.primary} stopOpacity="0.07" />
                                <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
                            </RadialGradient>
                        </Defs>
                        <Rect width={GLOW_SIZE} height={GLOW_SIZE} fill="url(#splashGlow)" />
                    </Svg>
                </View>

                <View
                    style={[
                        styles.content,
                        {
                            paddingTop: insets.top + heightPixel(48),
                            paddingBottom: heightPixel(150) + Math.max(insets.bottom, heightPixel(12)),
                        },
                    ]}
                >
                    <View style={styles.brand}>
                        <Animated.View style={[styles.emblem_wrap, animations.emblem]}>
                            <Image
                                source={images.logo}
                                style={styles.emblem}
                                resize="contain"
                            />
                        </Animated.View>

                        <Animated.View style={[styles.wordmark_wrap, animations.wordmark]}>
                            <Text
                                align="center"
                                size={22}
                                weight="bold"
                                color={colors.dark_primary}
                            >
                                {APP_NAME}
                            </Text>
                        </Animated.View>

                        <Animated.View style={[styles.tagline_wrap, animations.tagline]}>
                            <Text
                                align="center"
                                size={11}
                                weight="semibold"
                                color={colors.dark_primary}
                                style={styles.tagline}
                            >
                                TRUST. COMMUNITY. GROWTH.
                            </Text>
                        </Animated.View>

                        <Animated.View style={[styles.subtitle_wrap, animations.subtitle]}>
                            <Text align="center" size={15} color={colors.gray} style={styles.subtitle}>
                                Discover trusted community businesses.
                            </Text>
                            <Text align="center" size={15} color={colors.gray} style={styles.subtitle}>
                                Let's grow together.
                            </Text>
                            <Text align="center" size={15} color={colors.gray} style={styles.subtitle}>
                                Built for the Jamat.
                            </Text>
                        </Animated.View>
                    </View>
                </View>

                <Animated.View
                    style={[
                        styles.cta,
                        {
                            paddingBottom: Math.max(insets.bottom, heightPixel(20)) + heightPixel(12),
                        },
                        animations.cta,
                    ]}
                >
                    <Button size="lg" onPress={functions.onGetStarted}>
                        Get started
                    </Button>
                </Animated.View>
            </View>
        </PrimaryLayout>
    )
}

export default Onboarding

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.white,
    },
    glow_wrap: {
        position: "absolute",
        top: heightPixel(72),
        alignSelf: "center",
        width: GLOW_SIZE,
        height: GLOW_SIZE,
    },
    content: {
        flex: 1,
        justifyContent: "center",
        paddingHorizontal: widthPixel(32),
    },
    brand: {
        alignItems: "center",
        marginTop: heightPixel(-36),
        gap: heightPixel(4),
    },
    emblem_wrap: {
        marginBottom: heightPixel(18),
    },
    emblem: {
        width: EMBLEM_SIZE,
        height: EMBLEM_SIZE,
    },
    wordmark_wrap: {
        alignItems: "center",
    },
    tagline_wrap: {
        marginTop: heightPixel(8),
    },
    tagline: {
        letterSpacing: 2,
    },
    subtitle_wrap: {
        marginTop: heightPixel(16),
        alignItems: "center",
        gap: heightPixel(2),
        paddingHorizontal: widthPixel(8),
    },
    subtitle: {
        lineHeight: heightPixel(24),
    },
    cta: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: widthPixel(28),
    },
})
