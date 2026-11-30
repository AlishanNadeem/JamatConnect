import { memo, useCallback, useRef } from "react"
import { StyleSheet, View } from "react-native"
import { RectButton } from "react-native-gesture-handler"
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Avatar from "../Avatar"
import Row from "../Row"
import StarIcon from "../StarIcon"
import Text from "../Text"

export const Stars = ({ rating, size = 14 }) => (
    <Row align="center" gap={2} style={styles.stars}>
        {[1, 2, 3, 4, 5].map((value) => (
            <StarIcon
                key={value}
                size={size}
                color={value <= rating ? colors.yellow : colors.light_gray}
                filled={value <= rating}
            />
        ))}
    </Row>
)

const ReviewCardContent = ({ data, background, display_name }) => {
    const { name, image_url, rating, comment, created_at } = data

    return (
        <View style={[styles.container, { backgroundColor: background }]}>
            <Row align="center" gap={10}>
                <Avatar
                    source={{ uri: image_url }}
                    name={name}
                    size={40}
                />
                <View style={styles.meta}>
                    <Text size={14} weight="semibold" lines={1}>
                        {display_name}
                    </Text>
                    <Row align="center" justify="space-between" gap={8}>
                        <Stars rating={rating} />
                        <Text size={11} color={colors.gray}>
                            {formatDate(created_at)}
                        </Text>
                    </Row>
                </View>
            </Row>
            {comment ? (
                <Text size={13} color={colors.dark_gray}>
                    {comment}
                </Text>
            ) : null}
        </View>
    )
}

const ReviewCard = ({ data, background = colors.white, is_mine = false, onDelete, deleting = false }) => {

    const swipeable_ref = useRef(null)
    const display_name = is_mine ? `${data?.name || "Member"} (You)` : data?.name

    const onPressDelete = useCallback(() => {
        swipeable_ref.current?.close()
        onDelete?.()
    }, [onDelete])

    const renderRightActions = useCallback(() => (
        <RectButton
            style={styles.delete_action}
            onPress={onPressDelete}
            enabled={!deleting}
        >
            <Text size={13} weight="semibold" color={colors.white}>
                {deleting ? "Deleting..." : "Delete"}
            </Text>
        </RectButton>
    ), [deleting, onPressDelete])

    const content = (
        <ReviewCardContent
            data={data}
            background={background}
            display_name={display_name}
        />
    )

    if (!onDelete) return content

    return (
        <Swipeable
            ref={swipeable_ref}
            friction={2}
            rightThreshold={40}
            overshootRight={false}
            enabled={!deleting}
            renderRightActions={renderRightActions}
        >
            {content}
        </Swipeable>
    )
}

export default memo(ReviewCard)

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(10),
        padding: widthPixel(12),
        borderRadius: heightPixel(14),
        backgroundColor: colors.white,
    },
    meta: {
        flex: 1,
        gap: heightPixel(4),
    },
    stars: {
        width: "auto",
    },
    delete_action: {
        width: widthPixel(88),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.danger,
        borderTopRightRadius: heightPixel(14),
        borderBottomRightRadius: heightPixel(14),
    },
})
