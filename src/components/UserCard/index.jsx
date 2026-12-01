import { memo } from "react"
import { StyleSheet, View } from "react-native"
import colors from "../../helpers/colors"
import { formatDate } from "../../helpers/date"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import Avatar from "../Avatar"
import Icon from "../Icon"
import Row from "../Row"
import Text from "../Text"

const UserCard = ({ data, date_label, date_options = {}, onChat, onCall, onEmail, onResume }) => {

    const {
        name,
        image_url,
        date,
        message,
    } = data

    const has_actions = Boolean(onChat || onCall || onEmail || onResume)

    return (
        <View style={styles.container}>
            <Row align="center" gap={14}>
                <Avatar
                    source={{ uri: image_url }}
                    name={name}
                    size={52}
                    border={colors.white}
                />
                <View style={styles.content}>
                    <Text size={16} weight="semibold" lines={1}>
                        {name}
                    </Text>
                    {date ? (
                        <Text size={12} color={colors.gray}>
                            {date_label ? `${date_label} ` : ""}{formatDate(date, date_options)}
                        </Text>
                    ) : null}
                </View>
                {has_actions ? (
                    <Row align="center" gap={8} style={styles.actions}>
                        {onResume ? (
                            <Icon
                                name="file-text"
                                size={36}
                                space
                                rounded="half"
                                background={colors.lightest_primary}
                                color={colors.primary}
                                onPress={onResume}
                            />
                        ) : null}
                        {onCall ? (
                            <Icon
                                name="phone"
                                size={36}
                                space
                                rounded="half"
                                background={colors.lightest_primary}
                                color={colors.primary}
                                onPress={onCall}
                            />
                        ) : null}
                        {onEmail ? (
                            <Icon
                                name="mail"
                                size={36}
                                space
                                rounded="half"
                                background={colors.lightest_primary}
                                color={colors.primary}
                                onPress={onEmail}
                            />
                        ) : null}
                        {onChat ? (
                            <Icon
                                name="message-circle-more"
                                size={36}
                                space
                                rounded="half"
                                background={colors.lightest_primary}
                                color={colors.primary}
                                onPress={onChat}
                            />
                        ) : null}
                    </Row>
                ) : null}
            </Row>
            {message ? (
                <View style={styles.message}>
                    <Text size={12} weight="semibold" color={colors.dark_gray}>
                        Message
                    </Text>
                    <Text size={13} color={colors.dark_gray} style={styles.message_text}>
                        {message}
                    </Text>
                </View>
            ) : null}
        </View>
    )
}

export default memo(UserCard)

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(12),
        paddingHorizontal: widthPixel(16),
        paddingVertical: heightPixel(16),
        borderRadius: heightPixel(16),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
    content: {
        flex: 1,
        gap: heightPixel(4),
    },
    actions: {
        width: "auto",
    },
    message: {
        gap: heightPixel(4),
        paddingTop: heightPixel(12),
        borderTopWidth: heightPixel(1),
        borderTopColor: colors.light_gray,
    },
    message_text: {
        lineHeight: heightPixel(18),
    },
})
