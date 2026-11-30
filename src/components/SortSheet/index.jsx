import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import BottomSheetModal from "../BottomSheetModal"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"
import Touchable from "../Touchable"

// Sort options per list. Values match the backend's ?sort= options.
export const BUSINESS_SORT_OPTIONS = [
    { label: "Newest", value: "newest" },
    { label: "Top rated", value: "top_rated" },
    { label: "Most reviewed", value: "most_reviewed" },
    { label: "Name A–Z", value: "name" },
]

export const JOB_SORT_OPTIONS = [
    { label: "Newest", value: "newest" },
    { label: "Top rated employers", value: "top_rated_employers" },
    { label: "Job title A–Z", value: "title" },
]

// Every list starts on "newest", which is also the backend default.
export const DEFAULT_SORT = "newest"

const labelOf = (options, value) =>
    (options.find((option) => option.value === value) ?? options[0]).label

// Row above a list, as in the prototype: "N jobs" on the left, the sort on the right.
// singular / plural name the items, e.g. "job" / "jobs".
export const SortBar = memo(({ count, singular, plural, options, sort, onOpen }) => (
    <Row align="center" justify="space-between">
        <Row align="center" gap={4} style={styles.count}>
            <Text size={12} weight="bold" color={colors.gray}>{count}</Text>
            <Text size={12} color={colors.gray}>{count === 1 ? singular : plural}</Text>
        </Row>
        <Touchable onPress={onOpen}>
            <Row align="center" gap={4} style={styles.trigger}>
                <Icon name="arrow-up-down" size={13} color={colors.gray} />
                <Text size={12} weight="semibold" color={colors.gray}>
                    {labelOf(options, sort)}
                </Text>
                <Icon name="chevron-down" size={12} color={colors.gray} />
            </Row>
        </Touchable>
    </Row>
))

// Picking an option applies it and closes the sheet.
const SortSheet = ({ visible, options, sort, onSelect, onClose }) => (
    <BottomSheetModal
        visible={visible}
        onClose={onClose}
        title="Sort by"
    >
        <View style={styles.options}>
            {options.map((option) => {
                const selected = option.value === sort
                return (
                    <Touchable
                        key={option.value}
                        onPress={() => {
                            onSelect?.(option.value)
                            onClose?.()
                        }}
                    >
                        <Row align="center" justify="space-between" style={styles.option}>
                            <Text size={14} color={colors.black}>
                                {option.label}
                            </Text>
                            <View style={[styles.radio, selected && styles.radio_on]} />
                        </Row>
                    </Touchable>
                )
            })}
        </View>
    </BottomSheetModal>
)

export default memo(SortSheet)

const styles = StyleSheet.create({
    count: {
        width: "auto",
    },
    trigger: {
        width: "auto",
        paddingVertical: heightPixel(4),
        paddingLeft: widthPixel(8),
    },
    options: {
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
})
