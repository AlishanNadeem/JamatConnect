import { memo, useEffect, useRef, useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import { getPlaceDetails, mapPlaceToAddress, searchPlaces } from "../../services/places"
import FlatList from "../FlatList"
import Icon from "../Icon"
import Input from "../Input"
import Text from "../Text"
import Touchable from "../Touchable"

const DEBOUNCE_MS = 350

const AddressAutocomplete = ({
    value = "",
    onChangeText,
    onPlaceSelected,
    onBlur,
    label = "Street Address",
    placeholder = "Search street address",
    required = false,
    error = "",
    helper = "",
}) => {
    const [query, setQuery] = useState(value)
    const [suggestions, setSuggestions] = useState([])
    const [loading, setLoading] = useState(false)
    const [selecting, setSelecting] = useState(false)
    const [open, setOpen] = useState(false)
    const [lookup_error, setLookupError] = useState("")
    const request_id = useRef(0)
    const abort_ref = useRef(null)

    useEffect(() => {
        setQuery(value)
    }, [value])

    useEffect(() => {
        const trimmed = query.trim()

        if (selecting) return undefined
        if (trimmed.length < 3) {
            setSuggestions([])
            setOpen(false)
            setLoading(false)
            setLookupError("")
            return undefined
        }

        const timer = setTimeout(async () => {
            const id = ++request_id.current
            abort_ref.current?.abort?.()
            const controller = typeof AbortController !== "undefined" ? new AbortController() : null
            abort_ref.current = controller

            setLoading(true)
            setLookupError("")

            try {
                const results = await searchPlaces(trimmed, { signal: controller?.signal })
                if (id !== request_id.current) return
                setSuggestions(results)
                setOpen(Boolean(results.length))
            } catch (err) {
                if (err?.name === "AbortError") return
                if (id !== request_id.current) return
                setSuggestions([])
                setOpen(false)
                setLookupError(err?.message || "Unable to search addresses.")
            } finally {
                if (id === request_id.current) setLoading(false)
            }
        }, DEBOUNCE_MS)

        return () => {
            clearTimeout(timer)
            abort_ref.current?.abort?.()
        }
    }, [query, selecting])

    const handleChangeText = (text) => {
        setSelecting(false)
        setQuery(text)
        onChangeText?.(text)
    }

    const handleSelect = async (suggestion) => {
        setSelecting(true)
        setOpen(false)
        setSuggestions([])
        setLoading(false)
        setLookupError("")
        setQuery(suggestion.description)

        try {
            const details = await getPlaceDetails(suggestion.place_id)
            const address = mapPlaceToAddress(details)
            setQuery(address.formatted || suggestion.description)
            onPlaceSelected?.(address)
        } catch (err) {
            setLookupError(err?.message || "Unable to load that address.")
            setSelecting(false)
        }
    }

    return (
        <View style={styles.container}>
            <Input
                required={required}
                label={label}
                placeholder={placeholder}
                value={query}
                onChangeText={handleChangeText}
                onBlur={onBlur}
                error={error || lookup_error}
                icon={loading ? undefined : "search"}
            />
            {loading ? (
                <View style={styles.loading_row}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text size={12} color={colors.gray}>
                        Searching addresses…
                    </Text>
                </View>
            ) : null}
            {!loading && helper && !error && !lookup_error ? (
                <Text size={12} color={colors.gray}>
                    {helper}
                </Text>
            ) : null}
            {open && suggestions.length ? (
                <View style={styles.suggestions}>
                    <FlatList
                        data={suggestions}
                        scrollEnabled={false}
                        separator={0}
                        keyExtractor={(item) => item.place_id}
                        renderItem={({ item }) => (
                            <Touchable onPress={() => handleSelect(item)} style={styles.suggestion}>
                                <Icon name="map-pin" size={16} color={colors.primary} />
                                <View style={styles.suggestion_copy}>
                                    <Text size={13} weight="semibold" lines={1}>
                                        {item.main_text}
                                    </Text>
                                    {item.secondary_text ? (
                                        <Text size={11} color={colors.gray} lines={1}>
                                            {item.secondary_text}
                                        </Text>
                                    ) : null}
                                </View>
                            </Touchable>
                        )}
                    />
                </View>
            ) : null}
        </View>
    )
}

export default memo(AddressAutocomplete)

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(8),
        zIndex: 2,
    },
    loading_row: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(8),
    },
    suggestions: {
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        borderRadius: heightPixel(12),
        backgroundColor: colors.white,
        overflow: "hidden",
    },
    suggestion: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(10),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(12),
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.light_gray,
    },
    suggestion_copy: {
        flex: 1,
        minWidth: 0,
        gap: heightPixel(2),
    },
})
