import { useCallback, useEffect, useRef } from "react"
import { Animated, Easing } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useDispatch } from "react-redux"
import { reset } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { completeOnboarding } from "../../redux/slices/general.slice"

const useOnboardingController = () => {
    const dispatch = useDispatch()
    const insets = useSafeAreaInsets()

    const emblem_opacity = useRef(new Animated.Value(0)).current
    const emblem_scale = useRef(new Animated.Value(0.55)).current
    const emblem_rotate = useRef(new Animated.Value(-1)).current
    const wordmark_opacity = useRef(new Animated.Value(0)).current
    const wordmark_translate = useRef(new Animated.Value(18)).current
    const tagline_opacity = useRef(new Animated.Value(0)).current
    const tagline_translate = useRef(new Animated.Value(18)).current
    const subtitle_opacity = useRef(new Animated.Value(0)).current
    const subtitle_translate = useRef(new Animated.Value(18)).current
    const cta_opacity = useRef(new Animated.Value(0)).current
    const cta_translate = useRef(new Animated.Value(18)).current

    useEffect(() => {
        const fade_up = (opacity, translate, delay) => Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 600,
                delay,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(translate, {
                toValue: 0,
                duration: 600,
                delay,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ])

        Animated.sequence([
            Animated.parallel([
                Animated.timing(emblem_opacity, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
                    useNativeDriver: true,
                }),
                Animated.timing(emblem_scale, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
                    useNativeDriver: true,
                }),
                Animated.timing(emblem_rotate, {
                    toValue: 0,
                    duration: 1000,
                    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
                    useNativeDriver: true,
                }),
            ]),
            Animated.parallel([
                fade_up(wordmark_opacity, wordmark_translate, 0),
                fade_up(tagline_opacity, tagline_translate, 150),
                fade_up(subtitle_opacity, subtitle_translate, 300),
                fade_up(cta_opacity, cta_translate, 500),
            ]),
        ]).start()
    }, [
        cta_opacity,
        cta_translate,
        emblem_opacity,
        emblem_rotate,
        emblem_scale,
        subtitle_opacity,
        subtitle_translate,
        tagline_opacity,
        tagline_translate,
        wordmark_opacity,
        wordmark_translate,
    ])

    const finish = useCallback((route) => {
        dispatch(completeOnboarding())
        reset(route)
    }, [dispatch])

    const onGetStarted = useCallback(() => {
        finish(ROUTES.LOGIN)
    }, [finish])

    return {
        values: {
            insets,
            animations: {
                emblem: {
                    opacity: emblem_opacity,
                    transform: [
                        { scale: emblem_scale },
                        {
                            rotate: emblem_rotate.interpolate({
                                inputRange: [-1, 0],
                                outputRange: ["-45deg", "0deg"],
                            }),
                        },
                    ],
                },
                wordmark: {
                    opacity: wordmark_opacity,
                    transform: [{ translateY: wordmark_translate }],
                },
                tagline: {
                    opacity: tagline_opacity,
                    transform: [{ translateY: tagline_translate }],
                },
                subtitle: {
                    opacity: subtitle_opacity,
                    transform: [{ translateY: subtitle_translate }],
                },
                cta: {
                    opacity: cta_opacity,
                    transform: [{ translateY: cta_translate }],
                },
            },
        },
        functions: {
            onGetStarted,
        },
    }
}

export default useOnboardingController
