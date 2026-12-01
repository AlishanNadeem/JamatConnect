import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { heightPixel } from "../../helpers/metrics"
import { formatFileSize } from "../../hooks/useResume"
import Button from "../Button"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"

/**
 * Shows the user's resume with view / replace (and optionally remove) actions,
 * or an upload prompt when there isn't one.
 * `compact` uses smaller buttons and a shorter empty state, for use inside other screens.
 */
const ResumeCard = ({
    resume,
    onView,
    onUpload,
    onRemove,
    is_opening = false,
    is_uploading = false,
    is_deleting = false,
    compact = false,
    empty_description = "You can still apply for jobs without one.",
}) => {

    const button_size = compact ? "sm" : "md"

    if (!resume) {
        return (
            <View style={[styles.empty, compact && styles.empty_compact]}>
                <Icon
                    name="file-up"
                    size={compact ? 44 : 56}
                    space
                    rounded="full"
                    background={colors.lightest_primary}
                    color={colors.primary}
                />
                <Text size={compact ? 14 : 16} weight="semibold" align="center">
                    No resume added
                </Text>
                {empty_description ? (
                    <Text size={compact ? 12 : 13} color={colors.gray} align="center">
                        {empty_description}
                    </Text>
                ) : null}
                <View style={styles.full_width}>
                    <Button size={button_size} onPress={onUpload} loading={is_uploading}>
                        Upload Resume
                    </Button>
                </View>
            </View>
        )
    }

    const details = [
        formatFileSize(resume.size),
        resume.uploaded_at ? `Uploaded ${formatDate(resume.uploaded_at)}` : null,
    ].filter(Boolean).join(" · ")

    return (
        <View style={styles.container}>
            <Row align="center" gap={12}>
                <Icon
                    name="file-text"
                    size={compact ? 40 : 44}
                    space
                    rounded="half"
                    background={colors.lightest_primary}
                    color={colors.primary}
                />
                <View style={styles.file_info}>
                    <Text size={compact ? 14 : 15} weight="semibold" lines={1}>
                        {resume.name}
                    </Text>
                    {details ? (
                        <Text size={12} color={colors.gray}>
                            {details}
                        </Text>
                    ) : null}
                </View>
            </Row>

            {compact ? (
                <Row gap={12}>
                    <View style={styles.action}>
                        <Button size="sm" type="secondary" onPress={onView} loading={is_opening}>
                            View
                        </Button>
                    </View>
                    <View style={styles.action}>
                        <Button size="sm" onPress={onUpload} loading={is_uploading}>
                            Replace
                        </Button>
                    </View>
                </Row>
            ) : (
                <>
                    <Button type="secondary" onPress={onView} loading={is_opening}>
                        View Resume
                    </Button>
                    <Row gap={12}>
                        <View style={styles.action}>
                            <Button onPress={onUpload} loading={is_uploading}>
                                Replace
                            </Button>
                        </View>
                        {onRemove ? (
                            <View style={styles.action}>
                                <Button type="danger" onPress={onRemove} loading={is_deleting}>
                                    Remove
                                </Button>
                            </View>
                        ) : null}
                    </Row>
                </>
            )}
        </View>
    )
}

export default memo(ResumeCard)

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(14),
    },
    empty: {
        alignItems: "center",
        gap: heightPixel(10),
    },
    empty_compact: {
        gap: heightPixel(6),
    },
    full_width: {
        alignSelf: "stretch",
        marginTop: heightPixel(6),
    },
    file_info: {
        flex: 1,
        gap: heightPixel(2),
    },
    action: {
        flex: 1,
    },
})
