import Geolocation from "@react-native-community/geolocation"
import { useCallback, useEffect, useState } from "react"
import { Alert, Linking, Platform } from "react-native"
import { check, openSettings, PERMISSIONS, request, RESULTS } from "react-native-permissions"

// Permission is requested through react-native-permissions first.
Geolocation.setRNConfiguration({
    skipPermissionRequests: true,
    authorizationLevel: "whenInUse",
    enableBackgroundLocationUpdates: false,
    locationProvider: "auto",
})

const LOCATION_PERMISSION = Platform.select({
    ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
})

const isPermissionAllowed = (status) =>
    status === RESULTS.GRANTED || status === RESULTS.LIMITED

const buildLabel = (payload) => {
    const address = payload?.address || {}
    const city = address.city || address.town || address.village || address.suburb
    const state = address.state
    const country = address.country

    return [city, state || country].filter(Boolean).join(", ") || null
}

const reverseGeocode = async (latitude, longitude) => {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
        const response = await fetch(url, {
            headers: {
                Accept: "application/json",
                "User-Agent": "JamatConnect/1.0 (community app)",
            },
        })

        if (!response.ok) return null

        const payload = await response.json()
        return buildLabel(payload)
    } catch {
        return null
    }
}

const getPosition = () =>
    new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
            resolve,
            reject,
            {
                enableHighAccuracy: false,
                timeout: 15000,
                maximumAge: 60000,
            },
        )
    })

const useCurrentLocation = ({ auto = true } = {}) => {
    const [coords, setCoords] = useState(null)
    const [label, setLabel] = useState(null)
    const [status, setStatus] = useState("idle") // idle | requesting | locating | ready | denied | error
    const [error, setError] = useState(null)

    const showPermissionDeniedAlert = useCallback(() => {
        Alert.alert(
            "Location Required",
            "Turn on location access to see where you are and nearby community content.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Open Settings",
                    onPress: () => {
                        openSettings().catch(() => {
                            Linking.openSettings().catch(() => {})
                        })
                    },
                },
            ],
        )
    }, [])

    const requestPermission = useCallback(async () => {
        if (!LOCATION_PERMISSION) return false

        const current = await check(LOCATION_PERMISSION)
        if (isPermissionAllowed(current)) return true

        if (current === RESULTS.DENIED || current === RESULTS.LIMITED) {
            const next = await request(LOCATION_PERMISSION)
            return isPermissionAllowed(next)
        }

        // Blocked / unavailable — send the user to Settings.
        return false
    }, [])

    const refresh = useCallback(async ({ prompt_settings = true } = {}) => {
        setError(null)
        setStatus("requesting")

        const granted = await requestPermission()
        if (!granted) {
            setStatus("denied")
            setCoords(null)
            setLabel(null)
            if (prompt_settings) showPermissionDeniedAlert()
            return null
        }

        setStatus("locating")

        try {
            const position = await getPosition()
            const next_coords = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            }
            setCoords(next_coords)

            const place_label = await reverseGeocode(next_coords.latitude, next_coords.longitude)
            setLabel(place_label || "Current location")
            setStatus("ready")
            return { ...next_coords, label: place_label || "Current location" }
        } catch (err) {
            setStatus("error")
            setError(err?.message || "Unable to get your location.")
            setCoords(null)
            setLabel(null)
            return null
        }
    }, [requestPermission, showPermissionDeniedAlert])

    useEffect(() => {
        if (!auto) return
        refresh({ prompt_settings: false })
    }, [auto, refresh])

    return {
        coords,
        label,
        status,
        error,
        is_loading: status === "requesting" || status === "locating",
        refresh,
    }
}

export default useCurrentLocation
