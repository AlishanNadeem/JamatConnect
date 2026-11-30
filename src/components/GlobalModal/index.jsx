import { useEffect, useRef } from "react"
import { Animated, Modal, StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { GLOBAL_HORIZONTAL_PADDING, heightPixel, widthPixel } from "../../helpers/metrics"
import Button from "../Button"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"

const MODAL_THEME = {
    info: {
        icon: "circle-check",
        icon_color: colors.primary,
        icon_background: colors.lightest_primary,
    },
    confirm: {
        icon: "alert-circle",
        icon_color: colors.warning,
        icon_background: colors.light_warning,
    },
}

const GlobalModal = ({ visible, type = "info", title, button_text = "OK", message, onOk, onYes, onNo }) => {

    const scale_animation = useRef(new Animated.Value(0)).current
    const fade_animation = useRef(new Animated.Value(0)).current
    const theme = MODAL_THEME[type] || MODAL_THEME.info

    useEffect(() => {
        if (!visible) return

        scale_animation.setValue(0.92)
        fade_animation.setValue(0)

        Animated.parallel([
            Animated.timing(fade_animation, {
                toValue: 1,
                duration: 180,
                useNativeDriver: true,
            }),
            Animated.spring(scale_animation, {
                toValue: 1,
                useNativeDriver: true,
                tension: 68,
                friction: 9,
            }),
        ]).start()
    }, [fade_animation, scale_animation, visible])

    return (
        <Modal visible={visible} animationType="none" statusBarTranslucent transparent>
            <Animated.View style={[styles.overlay, { opacity: fade_animation }]}>
                <Animated.View
                    style={[
                        styles.container,
                        {
                            opacity: fade_animation,
                            transform: [{ scale: scale_animation }],
                        },
                    ]}
                >
                    <View style={[styles.icon_wrap, { backgroundColor: theme.icon_background }]}>
                        <Icon
                            name={theme.icon}
                            size={28}
                            color={theme.icon_color}
                        />
                    </View>

                    <View style={styles.content}>
                        {title ? (
                            <Text size={18} weight="bold" align="center" color={colors.black}>
                                {title}
                            </Text>
                        ) : null}
                        {message ? (
                            <Text size={14} align="center" color={colors.dark_gray} style={styles.message}>
                                {message}
                            </Text>
                        ) : null}
                    </View>

                    {type === "info" ? (
                        <Button onPress={onOk} rounded="half">
                            {button_text || "OK"}
                        </Button>
                    ) : (
                        <Row gap={10} style={styles.actions}>
                            <View style={styles.action_button}>
                                <Button onPress={onNo} type="secondary" rounded="half">
                                    Cancel
                                </Button>
                            </View>
                            <View style={styles.action_button}>
                                <Button onPress={onYes} rounded="half">
                                    Confirm
                                </Button>
                            </View>
                        </Row>
                    )}
                </Animated.View>
            </Animated.View>
        </Modal>
    )
}

export default GlobalModal

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: GLOBAL_HORIZONTAL_PADDING * 1.5,
        backgroundColor: "rgba(16, 24, 20, 0.48)",
    },
    container: {
        width: "100%",
        maxWidth: widthPixel(360),
        backgroundColor: colors.white,
        borderRadius: heightPixel(22),
        paddingHorizontal: widthPixel(22),
        paddingTop: heightPixel(28),
        paddingBottom: heightPixel(20),
        gap: heightPixel(18),
        alignItems: "center",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.14,
        shadowRadius: 24,
        elevation: 10,
    },
    icon_wrap: {
        width: heightPixel(56),
        height: heightPixel(56),
        borderRadius: heightPixel(28),
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        width: "100%",
        gap: heightPixel(8),
        paddingHorizontal: widthPixel(4),
    },
    message: {
        lineHeight: heightPixel(21),
    },
    actions: {
        width: "100%",
    },
    action_button: {
        flex: 1,
    },
})
