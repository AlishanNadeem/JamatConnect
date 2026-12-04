import ReactNativeHapticFeedback from "react-native-haptic-feedback"

const OPTIONS = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
}

const trigger = (type) => {
    try {
        ReactNativeHapticFeedback.trigger(type, OPTIONS)
    } catch {
        // Native module may be missing until rebuild; never break presses.
    }
}

export const hapticLight = () => trigger("impactLight")
export const hapticMedium = () => trigger("impactMedium")
export const hapticSelection = () => trigger("selection")
export const hapticSuccess = () => trigger("notificationSuccess")
export const hapticWarning = () => trigger("notificationWarning")
export const hapticError = () => trigger("notificationError")

const haptics = {
    light: hapticLight,
    medium: hapticMedium,
    selection: hapticSelection,
    success: hapticSuccess,
    warning: hapticWarning,
    error: hapticError,
}

export default haptics
