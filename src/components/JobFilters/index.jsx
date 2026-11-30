import { memo, useCallback, useEffect, useState } from "react"
import { ScrollView, StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import BottomSheetModal from "../BottomSheetModal"
import Button from "../Button"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"
import Touchable from "../Touchable"

// Number of options picked: an array for multi-select filters, a string for single-select ones.
const countOf = (filter) => (filter.multi ? (filter.value?.length ?? 0) : (filter.value ? 1 : 0))

// Pill row under the search bar, as in the prototype: "Type ▾" "Work type ▾".
// An active pill turns green and shows the selection count, e.g. "Type (2) ▾".
export const JobFilterPills = memo(({ filters, onOpen }) => (
    <View>
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pills}
        >
            {filters.map((filter) => {
                const count = countOf(filter)
                const active = count > 0

                return (
                    <Touchable
                        key={filter.key}
                        onPress={() => onOpen(filter.key)}
                        style={[styles.pill, active && styles.pill_on]}
                    >
                        <Row align="center" gap={4} style={styles.pill_row}>
                            <Text size={12} weight="semibold" color={active ? colors.white : colors.black}>
                                {active ? (filter.active_label || `${filter.label} (${count})`) : filter.label}
                            </Text>
                            <Icon name="chevron-down" size={12} color={active ? colors.white : colors.black} />
                        </Row>
                    </Touchable>
                )
            })}
        </ScrollView>
    </View>
))

const OptionRow = ({ label, selected, multi, onPress }) => (
    <Touchable onPress={onPress}>
        <Row align="center" justify="space-between" style={styles.option}>
            <Text size={14} color={colors.black}>
                {label}
            </Text>
            {multi ? (
                <View style={[styles.box, selected && styles.box_on]}>
                    {selected ? <Icon name="check" size={13} color={colors.white} /> : null}
                </View>
            ) : (
                <View style={[styles.radio, selected && styles.radio_on]} />
            )}
        </Row>
    </Touchable>
)

// One sheet per filter, as in the prototype: option rows, then "Clear" and "Apply".
// Multi-select filters use checkboxes and an array value; single-select ones use radios and a string.
const JobFilters = ({
    visible,
    onClose,
    onApply,
    filter: next_filter,
}) => {

    // Keep the last filter while the sheet animates closed.
    const [filter, setFilter] = useState(next_filter)
    const [draft, setDraft] = useState(next_filter?.multi ? [] : "")

    useEffect(() => {
        if (next_filter) setFilter(next_filter)
    }, [next_filter])

    const next_key = next_filter?.key
    const next_multi = Boolean(next_filter?.multi)
    const next_value = next_filter?.value

    // Start from the applied value each time the sheet opens.
    useEffect(() => {
        if (!visible || !next_key) return
        setDraft(next_multi ? [...(next_value ?? [])] : (next_value || ""))
    }, [visible, next_key, next_multi, next_value])

    const handleSelect = useCallback((value) => {
        if (!filter?.multi) {
            setDraft(value)
            return
        }
        setDraft((current) => {
            const list = Array.isArray(current) ? current : []
            return list.includes(value)
                ? list.filter((item) => item !== value)
                : [...list, value]
        })
    }, [filter?.multi])

    // Clearing removes the filter straight away and closes the sheet.
    const handleClear = useCallback(() => {
        const empty = filter.multi ? [] : ""
        setDraft(empty)
        onApply?.(filter.key, empty)
        onClose?.()
    }, [filter?.key, filter?.multi, onApply, onClose])

    const handleApply = useCallback(() => {
        onApply?.(filter.key, draft)
        onClose?.()
    }, [filter?.key, draft, onApply, onClose])

    if (!filter) return null

    return (
        <BottomSheetModal
            visible={visible}
            onClose={onClose}
            title={filter.title}
            initial_height={480}
        >
            <ScrollView
                style={styles.options}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {filter.options.map((option) => {
                    // An empty value is allowed only for an explicit option such as "Any time".
                    if (!option?.value && option?.value !== "") return null
                    const value = String(option.value)
                    return (
                        <OptionRow
                            key={value}
                            label={option.label}
                            multi={filter.multi}
                            selected={filter.multi ? (Array.isArray(draft) && draft.includes(value)) : draft === value}
                            onPress={() => handleSelect(value)}
                        />
                    )
                })}
            </ScrollView>
            <Row gap={10} style={styles.actions}>
                <View style={styles.clear}>
                    <Button type="secondary" onPress={handleClear}>
                        Clear
                    </Button>
                </View>
                <View style={styles.apply}>
                    <Button onPress={handleApply}>
                        Apply
                    </Button>
                </View>
            </Row>
        </BottomSheetModal>
    )
}

export default memo(JobFilters)

const styles = StyleSheet.create({
    pills: {
        gap: widthPixel(7),
    },
    pill: {
        borderWidth: 1,
        borderColor: colors.light_gray,
        borderRadius: heightPixel(18),
        paddingHorizontal: widthPixel(13),
        paddingVertical: heightPixel(7),
        backgroundColor: colors.white,
    },
    pill_on: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    pill_row: {
        width: "auto",
    },
    options: {
        flexGrow: 0,
        maxHeight: heightPixel(380),
        marginTop: heightPixel(4),
    },
    option: {
        paddingVertical: heightPixel(12),
        borderBottomWidth: 1,
        borderBottomColor: colors.background,
    },
    radio: {
        width: heightPixel(21),
        height: heightPixel(21),
        borderRadius: heightPixel(11),
        borderWidth: 1.5,
        borderColor: colors.light_gray,
    },
    radio_on: {
        borderWidth: heightPixel(6),
        borderColor: colors.primary,
    },
    box: {
        width: heightPixel(21),
        height: heightPixel(21),
        borderRadius: heightPixel(6),
        borderWidth: 1.5,
        borderColor: colors.light_gray,
        backgroundColor: colors.white,
        alignItems: "center",
        justifyContent: "center",
    },
    box_on: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    actions: {
        marginTop: heightPixel(16),
    },
    clear: {
        width: widthPixel(96),
    },
    apply: {
        flex: 1,
    },
})
