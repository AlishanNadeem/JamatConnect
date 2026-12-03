import { useNavigation } from "@react-navigation/native"
import { useMemo } from "react"
import { StyleSheet, View } from "react-native"
import AddressAutocomplete from "../../../components/AddressAutocomplete"
import Dropdown from "../../../components/Dropdown"
import Icon from "../../../components/Icon"
import Text from "../../../components/Text"
import Touchable from "../../../components/Touchable"
import colors from "../../../helpers/colors"
import {
    getCityOptions,
    getCountryOptions,
    getStateOptions,
} from "../../../helpers/location"
import { heightPixel, widthPixel } from "../../../helpers/metrics"
import { ROUTES } from "../../../helpers/routes"
import { hasValidCoordinates } from "../../../services/places"

const EMPTY_ADDRESS = {
    formatted: "",
    country: "",
    country_code: "",
    state: "",
    state_code: "",
    city: "",
    latitude: 0,
    longitude: 0,
    place_id: null,
}

const clearAddressFieldErrors = (formik, fields = []) => {
    const address_errors = formik.errors.address
    if (!address_errors || typeof address_errors !== "object") return

    const next_address_errors = { ...address_errors }
    fields.forEach((field) => {
        delete next_address_errors[field]
    })

    formik.setErrors({
        ...formik.errors,
        address: Object.keys(next_address_errors).length
            ? next_address_errors
            : undefined,
    })
}

const StepThree = ({ formik }) => {
    const navigation = useNavigation()
    const address = formik.values.address ?? EMPTY_ADDRESS
    const country_code = address.country_code
    const state_code = address.state_code
    const city = address.city
    const has_coords = hasValidCoordinates(
        address.latitude,
        address.longitude,
    )

    const country_options = useMemo(() => getCountryOptions(), [])
    const state_options = useMemo(() => {
        const options = getStateOptions(country_code)
        if (
            state_code
            && address.state
            && !options.some((option) => option.value === state_code)
        ) {
            return [
                { label: address.state, value: state_code },
                ...options,
            ]
        }
        return options
    }, [address.state, country_code, state_code])

    const city_options = useMemo(() => {
        const options = getCityOptions(country_code, state_code)
        if (city && !options.some((option) => option.value === city)) {
            return [{ label: city, value: city }, ...options]
        }
        return options
    }, [city, country_code, state_code])

    const has_country = Boolean(country_code)
    const has_state = Boolean(state_code)

    const patchAddress = (patch, { touch = [], clear_errors = [] } = {}) => {
        formik.setFieldValue(
            "address",
            {
                ...EMPTY_ADDRESS,
                ...address,
                ...patch,
            },
            false,
        )

        if (clear_errors.length) {
            clearAddressFieldErrors(formik, clear_errors)
        }

        if (touch.length) {
            formik.setTouched(
                {
                    ...formik.touched,
                    address: {
                        ...(formik.touched.address || {}),
                        ...Object.fromEntries(touch.map((field) => [field, true])),
                    },
                },
                false,
            )
        }
    }

    const onFormattedChange = (text) => {
        patchAddress(
            {
                formatted: text,
                latitude: 0,
                longitude: 0,
                place_id: null,
            },
            { clear_errors: ["latitude", "longitude"] },
        )
    }

    const onPlaceSelected = (address) => {
        patchAddress(
            {
                formatted: address.formatted || "",
                country: address.country || "",
                country_code: address.country_code || "",
                state: address.state || "",
                state_code: address.state_code || "",
                city: address.city || "",
                latitude: address.latitude ?? 0,
                longitude: address.longitude ?? 0,
                place_id: address.place_id || null,
            },
            {
                touch: ["formatted", "country", "state", "city", "latitude", "longitude"],
                clear_errors: [
                    "formatted",
                    "country",
                    "state",
                    "city",
                    "latitude",
                    "longitude",
                ],
            },
        )
    }

    const onCountryChange = (option) => {
        patchAddress(
            {
                country: option.label,
                country_code: option.value,
                state: "",
                state_code: "",
                city: "",
                latitude: 0,
                longitude: 0,
                place_id: null,
            },
            {
                touch: ["country"],
                clear_errors: ["country", "state", "city", "latitude", "longitude"],
            },
        )
    }

    const onStateChange = (option) => {
        patchAddress(
            {
                state: option.label,
                state_code: option.value,
                city: "",
                latitude: 0,
                longitude: 0,
                place_id: null,
            },
            {
                touch: ["state"],
                clear_errors: ["state", "city", "latitude", "longitude"],
            },
        )
    }

    const onCityChange = (option) => {
        patchAddress(
            {
                city: option.value,
                latitude: 0,
                longitude: 0,
                place_id: null,
            },
            {
                touch: ["city"],
                clear_errors: ["city", "latitude", "longitude"],
            },
        )
    }

    const openMapPicker = ({ use_my_location = false } = {}) => {
        navigation.navigate(ROUTES.PICK_LOCATION, {
            latitude: has_coords ? address.latitude : undefined,
            longitude: has_coords ? address.longitude : undefined,
            use_my_location,
        })
    }

    const address_touched = typeof formik.touched.address === "object"
        ? formik.touched.address
        : null
    const address_errors = typeof formik.errors.address === "object"
        ? formik.errors.address
        : null

    const address_error =
        (address_touched?.formatted && address_errors?.formatted)
        || (
            !has_coords
            && address_touched?.latitude
            && address_errors?.latitude
        )

    return (
        <View style={styles.container}>
            <AddressAutocomplete
                required
                label="Street Address"
                placeholder="Search street address"
                value={address.formatted}
                onChangeText={onFormattedChange}
                onPlaceSelected={onPlaceSelected}
                onBlur={formik.handleBlur("address.formatted")}
                error={address_error}
                helper={
                    has_coords
                        ? "Location pinned from your selected address."
                        : "Pick a suggestion so we can save the exact map location."
                }
            />

            <View style={styles.map_actions}>
                <Touchable onPress={() => openMapPicker()} style={styles.map_link}>
                    <Icon name="map-pin" size={14} color={colors.primary} />
                    <Text size={12} weight="semibold" color={colors.primary}>
                        Adjust on map
                    </Text>
                </Touchable>
                <View style={styles.map_divider} />
                <Touchable
                    onPress={() => openMapPicker({ use_my_location: true })}
                    style={styles.map_link}
                >
                    <Icon name="locate" size={14} color={colors.primary} />
                    <Text size={12} weight="semibold" color={colors.primary}>
                        Use my location
                    </Text>
                </Touchable>
            </View>

            <Dropdown
                required
                label="Country"
                placeholder="Select country"
                title="Select Country"
                options={country_options}
                value={country_code}
                onChange={onCountryChange}
                error={address_touched?.country && address_errors?.country}
            />
            <Dropdown
                required
                label="State"
                placeholder="Select state"
                title="Select State"
                options={state_options}
                value={state_code}
                disabled={!has_country}
                onChange={onStateChange}
                error={address_touched?.state && address_errors?.state}
            />
            <Dropdown
                required
                label="City"
                placeholder="Select city"
                title="Select City"
                options={city_options}
                value={address.city}
                disabled={!has_state}
                onChange={onCityChange}
                error={address_touched?.city && address_errors?.city}
            />
        </View>
    )
}

export default StepThree

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(16),
    },
    map_actions: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: widthPixel(10),
        marginTop: heightPixel(-4),
    },
    map_link: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(6),
        paddingVertical: heightPixel(2),
    },
    map_divider: {
        width: StyleSheet.hairlineWidth,
        height: heightPixel(12),
        backgroundColor: colors.light_gray,
    },
})
