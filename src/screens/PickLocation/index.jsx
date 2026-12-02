import { useNavigation, useRoute } from "@react-navigation/native"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
    ActivityIndicator,
    Alert,
    Platform,
    StyleSheet,
    useWindowDimensions,
    View,
} from "react-native"
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Button from "../../components/Button"
import Icon from "../../components/Icon"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import { ROUTES } from "../../helpers/routes"
import useCurrentLocation from "../../hooks/useCurrentLocation"
import { hasValidCoordinates, reverseGeocodeCoords } from "../../services/places"

const DEFAULT_DELTA = {
    latitudeDelta: 0.012,
    longitudeDelta: 0.012,
}

const FALLBACK_COORDS = {
    latitude: 24.8607,
    longitude: 67.0011,
}

const toCoordinate = (latitude, longitude) => {
    if (!hasValidCoordinates(latitude, longitude)) return null
    return { latitude, longitude }
}

const PickLocation = () => {
    const navigation = useNavigation()
    const route = useRoute()
    const insets = useSafeAreaInsets()
    const { width, height } = useWindowDimensions()
    const map_ref = useRef(null)
    const did_bootstrap = useRef(false)
    const pending_region = useRef(null)
    const map_ready_ref = useRef(false)

    const initial_from_params = toCoordinate(
        route.params?.latitude,
        route.params?.longitude,
    )
    const prefer_my_location = Boolean(route.params?.use_my_location)

    const [coordinate, setCoordinate] = useState(initial_from_params || FALLBACK_COORDS)
    const [confirming, setConfirming] = useState(false)
    const [map_ready, setMapReady] = useState(false)
    const [map_failed, setMapFailed] = useState(false)
    const [bootstrap_error, setBootstrapError] = useState("")
    const [status_note, setStatusNote] = useState(
        prefer_my_location || !initial_from_params ? "Finding your location…" : "",
    )

    const { refresh, is_loading: locating } = useCurrentLocation({ auto: false })

    const initial_region = useMemo(() => ({
        ...(initial_from_params || FALLBACK_COORDS),
        ...DEFAULT_DELTA,
    }), [initial_from_params])

    const animateTo = useCallback((next) => {
        if (!next || !map_ref.current) return
        map_ref.current.animateToRegion(
            {
                ...next,
                ...DEFAULT_DELTA,
            },
            350,
        )
    }, [])

    const applyCoordinate = useCallback((next, { animate = true } = {}) => {
        if (!next) return
        setCoordinate(next)
        setBootstrapError("")
        setStatusNote("")
        if (!animate) return
        if (map_ready_ref.current) animateTo(next)
        else pending_region.current = next
    }, [animateTo])

    const onMapReady = useCallback(() => {
        map_ready_ref.current = true
        setMapReady(true)
        setMapFailed(false)
        const next = pending_region.current
        if (!next) return
        pending_region.current = null
        animateTo(next)
    }, [animateTo])

    useEffect(() => {
        if (did_bootstrap.current) return
        did_bootstrap.current = true

        const bootstrap = async () => {
            if (initial_from_params && !prefer_my_location) {
                applyCoordinate(initial_from_params, { animate: false })
                return
            }

            const location = await refresh({ prompt_settings: prefer_my_location })
            if (location) {
                applyCoordinate({
                    latitude: location.latitude,
                    longitude: location.longitude,
                })
                return
            }

            if (initial_from_params) {
                applyCoordinate(initial_from_params)
                return
            }

            applyCoordinate(FALLBACK_COORDS)
            setBootstrapError("Couldn’t get your GPS location. Drag the pin to the business.")
            setStatusNote("")
        }

        bootstrap()
    }, [applyCoordinate, initial_from_params, prefer_my_location, refresh])

    useEffect(() => {
        if (map_ready) return undefined
        const timer = setTimeout(() => {
            if (!map_ready_ref.current) setMapFailed(true)
        }, 5000)
        return () => clearTimeout(timer)
    }, [map_ready])

    const onMapPress = (event) => {
        const next = event?.nativeEvent?.coordinate
        if (!next) return
        setCoordinate(next)
        setStatusNote("")
        setBootstrapError("")
    }

    const onMarkerDragEnd = (event) => {
        const next = event?.nativeEvent?.coordinate
        if (!next) return
        setCoordinate(next)
        setStatusNote("")
        setBootstrapError("")
    }

    const onConfirm = async () => {
        if (!coordinate || !hasValidCoordinates(coordinate.latitude, coordinate.longitude)) {
            Alert.alert("Pick a location", "Move the pin to your business address first.")
            return
        }

        setConfirming(true)
        try {
            let address
            try {
                address = await reverseGeocodeCoords(coordinate.latitude, coordinate.longitude)
            } catch {
                address = {
                    formatted: "",
                    country: "",
                    country_code: "",
                    state: "",
                    state_code: "",
                    city: "",
                    place_id: null,
                    latitude: coordinate.latitude,
                    longitude: coordinate.longitude,
                }
            }

            navigation.navigate({
                name: ROUTES.CREATE_BUSINESS,
                params: {
                    picked_address: {
                        ...address,
                        latitude: coordinate.latitude,
                        longitude: coordinate.longitude,
                    },
                },
                merge: true,
            })
        } finally {
            setConfirming(false)
        }
    }

    const onRecenter = async () => {
        setStatusNote("Finding your location…")
        const location = await refresh({ prompt_settings: true })
        if (!location) {
            setStatusNote("")
            return
        }
        applyCoordinate({
            latitude: location.latitude,
            longitude: location.longitude,
        })
    }

    return (
        <View style={styles.screen} collapsable={false}>
            <MapView
                ref={map_ref}
                style={{ width, height }}
                provider={PROVIDER_GOOGLE}
                googleRenderer={Platform.OS === "android" ? "LATEST" : undefined}
                initialRegion={initial_region}
                onMapReady={onMapReady}
                onPress={onMapPress}
                showsUserLocation
                showsMyLocationButton={false}
                loadingEnabled
                moveOnMarkerPress={false}
                toolbarEnabled={false}
            >
                {coordinate ? (
                    <Marker
                        coordinate={coordinate}
                        draggable
                        onDragEnd={onMarkerDragEnd}
                    />
                ) : null}
            </MapView>

            {map_failed ? (
                <View style={styles.map_error}>
                    <Text size={14} weight="semibold" align="center">
                        Map didn’t load
                    </Text>
                    <Text size={12} color={colors.gray} align="center">
                        Usually Maps SDK isn’t enabled for your API key
                        {Platform.OS === "android" ? ", or the emulator has no Google Play services" : ""}.
                    </Text>
                </View>
            ) : null}

            {(status_note || locating) && !bootstrap_error && !map_failed ? (
                <View style={[styles.status_chip, { top: heightPixel(12) }]}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text size={12} color={colors.dark_gray}>
                        {status_note || "Updating location…"}
                    </Text>
                </View>
            ) : null}

            <Touchable
                onPress={onRecenter}
                disabled={locating}
                style={[
                    styles.locate_fab,
                    { bottom: heightPixel(150) + Math.max(insets.bottom, heightPixel(12)) },
                ]}
            >
                {locating ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                    <Icon name="locate" size={20} color={colors.primary} />
                )}
            </Touchable>

            <View style={[styles.overlay, { paddingBottom: Math.max(insets.bottom, heightPixel(12)) }]}>
                <View style={styles.copy}>
                    <Text size={14} weight="semibold">
                        Drag the pin to your business
                    </Text>
                    <Text size={12} color={colors.gray}>
                        Tap the map or drag the marker, then confirm.
                    </Text>
                    {bootstrap_error ? (
                        <Text size={12} color={colors.warning}>
                            {bootstrap_error}
                        </Text>
                    ) : null}
                </View>

                <Button onPress={onConfirm} loading={confirming}>
                    Confirm pin
                </Button>
            </View>
        </View>
    )
}

export default PickLocation

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.light_gray,
        overflow: "hidden",
    },
    map_error: {
        ...StyleSheet.absoluteFillObject,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: widthPixel(28),
        gap: heightPixel(8),
        backgroundColor: "rgba(248, 250, 248, 0.92)",
    },
    status_chip: {
        position: "absolute",
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(8),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(8),
        borderRadius: heightPixel(20),
        backgroundColor: colors.white,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
    },
    locate_fab: {
        position: "absolute",
        right: widthPixel(16),
        width: heightPixel(44),
        height: heightPixel(44),
        borderRadius: heightPixel(22),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
    },
    overlay: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        gap: heightPixel(12),
        paddingHorizontal: widthPixel(16),
        paddingTop: heightPixel(14),
        backgroundColor: colors.white,
        borderTopLeftRadius: heightPixel(16),
        borderTopRightRadius: heightPixel(16),
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
    },
    copy: {
        gap: heightPixel(4),
    },
})
