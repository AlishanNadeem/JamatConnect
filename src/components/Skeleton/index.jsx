import { memo, useEffect, useRef, useState } from "react"
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import colors from "../../helpers/colors"
import { heightPixel } from "../../helpers/metrics"

// Base colours: "green" for large blocks such as the banner, "light" for text lines on white cards.
const TONES = {
    green: colors.lightest_primary,
    light: "#EDF2EE",
}

const SHIMMER_DURATION = 1300

// A soft placeholder shown while content loads: a pale block with a light band sweeping across.
// Give it the size of what it stands in for, so nothing jumps when the content arrives.
const Skeleton = ({ width = "100%", height = heightPixel(10), radius = heightPixel(5), tone = "light", style }) => {

    const progress = useRef(new Animated.Value(0)).current
    const [block_width, setBlockWidth] = useState(0)

    useEffect(() => {

        if (!block_width) return

        let animation = null
        let cancelled = false

        AccessibilityInfo.isReduceMotionEnabled().then((reduce_motion) => {
            if (cancelled || reduce_motion) return
            progress.setValue(0)
            animation = Animated.loop(
                Animated.timing(progress, {
                    toValue: 1,
                    duration: SHIMMER_DURATION,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                })
            )
            animation.start()
        })

        return () => {
            cancelled = true
            animation?.stop()
        }

    }, [block_width, progress])

    // The band is as wide as the block and travels from fully left to fully right of it.
    const translate_x = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-block_width, block_width],
    })

    return (
        <View
            accessibilityLabel="Loading"
            onLayout={(event) => setBlockWidth(event.nativeEvent.layout.width)}
            style={[
                styles.block,
                { width, height, borderRadius: radius, backgroundColor: TONES[tone] ?? TONES.light },
                style,
            ]}
        >
            {block_width ? (
                <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: translate_x }] }]}>
                    <LinearGradient
                        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.65)", "rgba(255,255,255,0)"]}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={StyleSheet.absoluteFill}
                    />
                </Animated.View>
            ) : null}
        </View>
    )
}

export default memo(Skeleton)

const styles = StyleSheet.create({
    block: {
        overflow: "hidden",
    },
})
