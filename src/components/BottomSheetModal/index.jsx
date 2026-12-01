import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from "@gorhom/bottom-sheet"
import { memo, useCallback, useEffect, useRef, useState } from "react"
import { Dimensions, InteractionManager, Modal, StyleSheet } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import colors from "../../helpers/colors"
import { BOTTOM_INSET, heightPixel, widthPixel } from "../../helpers/metrics"
import Text from "../Text"

// Tallest the sheet may grow to; longer content (lists) scrolls inside it.
const MAX_HEIGHT = Dimensions.get("window").height * 0.8

// A real bottom sheet (@gorhom/bottom-sheet): sizes itself to its content, drags down
// to close by the handle, and closes on backdrop tap or the Android back button.
// It is hosted in its own Modal + GestureHandlerRootView so it works anywhere,
// without any provider at the app root. Same props as before; initial_height is no
// longer needed because the sheet measures its content.
const BottomSheetModal = ({
    visible,
    onClose,
    onDismissed,
    title,
    subtitle,
    children,
}) => {

    const sheet_ref = useRef(null)
    const on_dismissed_ref = useRef(onDismissed)
    on_dismissed_ref.current = onDismissed

    // Stay mounted while the sheet animates closed.
    const [mounted, setMounted] = useState(visible)

    useEffect(() => {
        if (visible) setMounted(true)
        else sheet_ref.current?.close()
    }, [visible])

    // Runs once the sheet has fully closed, whether by drag, backdrop tap, back
    // button or the parent setting visible to false.
    const handleClosed = useCallback(() => {
        setMounted(false)
        if (visible) onClose?.()
        // Wait for the RN Modal to unmount before callers present Camera/Gallery.
        // Presenting another modal over this one freezes the app on iOS.
        InteractionManager.runAfterInteractions(() => {
            setTimeout(() => on_dismissed_ref.current?.(), 100)
        })
    }, [visible, onClose])

    const requestClose = useCallback(() => {
        sheet_ref.current?.close()
    }, [])

    const renderBackdrop = useCallback((props) => (
        <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.75}
            pressBehavior="close"
        />
    ), [])

    if (!mounted) return null

    return (
        <Modal
            visible
            transparent
            animationType="none"
            onRequestClose={requestClose}
            statusBarTranslucent
            navigationBarTranslucent
        >
            <GestureHandlerRootView style={styles.root}>
                <BottomSheet
                    ref={sheet_ref}
                    index={0}
                    enableDynamicSizing
                    maxDynamicContentSize={MAX_HEIGHT}
                    enablePanDownToClose
                    enableContentPanningGesture={false}
                    backdropComponent={renderBackdrop}
                    onClose={handleClosed}
                    backgroundStyle={styles.background}
                    handleStyle={styles.handle_area}
                    handleIndicatorStyle={styles.handle}
                    keyboardBehavior="interactive"
                    keyboardBlurBehavior="restore"
                    android_keyboardInputMode="adjustResize"
                >
                    <BottomSheetView style={styles.content}>
                        {title ? (
                            <Text size={18} weight="bold" style={styles.title} color={colors.black}>
                                {title}
                            </Text>
                        ) : null}
                        {subtitle ? (
                            <Text size={14} style={styles.subtitle} color={colors.gray}>
                                {subtitle}
                            </Text>
                        ) : null}
                        {children}
                    </BottomSheetView>
                </BottomSheet>
            </GestureHandlerRootView>
        </Modal>
    )
}

export default memo(BottomSheetModal)

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    background: {
        backgroundColor: colors.white,
        borderTopLeftRadius: heightPixel(24),
        borderTopRightRadius: heightPixel(24),
    },
    handle_area: {
        paddingTop: heightPixel(12),
        paddingBottom: heightPixel(20),
    },
    handle: {
        width: widthPixel(40),
        height: heightPixel(4),
        borderRadius: heightPixel(100),
        backgroundColor: colors.dark_gray,
    },
    content: {
        maxHeight: MAX_HEIGHT,
        paddingHorizontal: widthPixel(24),
        paddingBottom: BOTTOM_INSET + heightPixel(20),
    },
    title: {
        marginBottom: heightPixel(4),
    },
    subtitle: {
        marginBottom: heightPixel(24),
    },
})
