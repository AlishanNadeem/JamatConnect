import { GOOGLE_MAPS_API_KEY } from "../config/env"
import { getCountryCodeByName, getStateCodeByName } from "../helpers/location"

const AUTOCOMPLETE_URL = "https://maps.googleapis.com/maps/api/place/autocomplete/json"
const DETAILS_URL = "https://maps.googleapis.com/maps/api/place/details/json"
const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"

const getComponent = (components = [], type) =>
    components.find((component) => component.types?.includes(type))

export const searchPlaces = async (input, { signal } = {}) => {
    const query = String(input || "").trim()
    if (!query || query.length < 3) return []

    if (!GOOGLE_MAPS_API_KEY) {
        throw new Error("Google Maps API key is missing.")
    }

    const params = new URLSearchParams({
        input: query,
        types: "address",
        key: GOOGLE_MAPS_API_KEY,
    })

    const response = await fetch(`${AUTOCOMPLETE_URL}?${params.toString()}`, { signal })
    const payload = await response.json()

    if (payload.status !== "OK" && payload.status !== "ZERO_RESULTS") {
        throw new Error(payload.error_message || `Places autocomplete failed (${payload.status}).`)
    }

    return (payload.predictions || []).map((prediction) => ({
        place_id: prediction.place_id,
        description: prediction.description,
        main_text: prediction.structured_formatting?.main_text || prediction.description,
        secondary_text: prediction.structured_formatting?.secondary_text || "",
    }))
}

export const getPlaceDetails = async (place_id) => {
    if (!place_id) return null

    if (!GOOGLE_MAPS_API_KEY) {
        throw new Error("Google Maps API key is missing.")
    }

    const params = new URLSearchParams({
        place_id,
        fields: "place_id,formatted_address,address_component,geometry",
        key: GOOGLE_MAPS_API_KEY,
    })

    const response = await fetch(`${DETAILS_URL}?${params.toString()}`)
    const payload = await response.json()

    if (payload.status !== "OK" || !payload.result) {
        throw new Error(payload.error_message || `Place details failed (${payload.status}).`)
    }

    return payload.result
}

export const reverseGeocodeCoords = async (latitude, longitude) => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error("Valid coordinates are required.")
    }

    if (!GOOGLE_MAPS_API_KEY) {
        throw new Error("Google Maps API key is missing.")
    }

    const params = new URLSearchParams({
        latlng: `${latitude},${longitude}`,
        key: GOOGLE_MAPS_API_KEY,
    })

    const response = await fetch(`${GEOCODE_URL}?${params.toString()}`)
    const payload = await response.json()

    if (payload.status !== "OK" || !payload.results?.length) {
        throw new Error(payload.error_message || `Reverse geocode failed (${payload.status}).`)
    }

    return mapPlaceToAddress({
        ...payload.results[0],
        geometry: {
            location: {
                lat: latitude,
                lng: longitude,
            },
        },
    })
}

export const mapPlaceToAddress = (place) => {
    const components = place?.address_components || []
    const country_component = getComponent(components, "country")
    const state_component = getComponent(components, "administrative_area_level_1")
    const city_component =
        getComponent(components, "locality")
        || getComponent(components, "postal_town")
        || getComponent(components, "sublocality")
        || getComponent(components, "administrative_area_level_2")

    const country = country_component?.long_name || ""
    const country_code = country_component?.short_name || getCountryCodeByName(country)
    const state = state_component?.long_name || ""
    const state_code = state_component?.short_name
        || getStateCodeByName(country_code, state)
    const city = city_component?.long_name || ""

    const latitude = place?.geometry?.location?.lat
    const longitude = place?.geometry?.location?.lng

    return {
        place_id: place?.place_id || null,
        formatted: place?.formatted_address || "",
        country,
        country_code,
        state,
        state_code,
        city,
        latitude: typeof latitude === "number" ? latitude : null,
        longitude: typeof longitude === "number" ? longitude : null,
    }
}

export const hasValidCoordinates = (latitude, longitude) => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false
    // Null Island is not a valid business location for this product.
    return !(latitude === 0 && longitude === 0)
}
