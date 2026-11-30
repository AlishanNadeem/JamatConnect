import { memo, useCallback } from "react"
import { StyleSheet, View } from "react-native"
import { useSelector } from "react-redux"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { selectUser } from "../../redux/selectors"
import Avatar from "../Avatar"
import Badge from "../Badge"
import Icon from "../Icon"
import Text from "../Text"
import Touchable from "../Touchable"

const ProfileHeader = () => {

    const user = useSelector(selectUser)

    const onEditPress = useCallback(() => {
        navigate(ROUTES.EDIT_PROFILE)
    }, [])

    return (
        <Touchable onPress={onEditPress} style={styles.container}>
            <View style={styles.avatar_ring}>
                <Avatar
                    source={{ uri: user?.image_url }}
                    name={user?.name}
                    size={56}
                />
            </View>

            <View style={styles.content}>
                <Text size={17} weight="bold" lines={1}>
                    {user?.name || "Member"}
                </Text>
                {user?.email ? (
                    <Text size={13} color={colors.gray} lines={1} style={styles.email}>
                        {user.email}
                    </Text>
                ) : null}
                <Badge label="Free plan" mode="light_primary" style={styles.plan_badge} />
            </View>

            <Icon
                name="pencil"
                size={36}
                space
                color={colors.primary}
                background={colors.lightest_primary}
                rounded="half"
            />
        </Touchable>
    )
}

export default memo(ProfileHeader)

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: widthPixel(12),
        backgroundColor: colors.white,
        paddingHorizontal: widthPixel(14),
        paddingVertical: heightPixel(14),
        borderRadius: heightPixel(16),
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        overflow: "hidden",
    },
    avatar_ring: {
        padding: heightPixel(3),
        borderRadius: heightPixel(32),
        backgroundColor: colors.lightest_primary,
    },
    content: {
        flex: 1,
        gap: heightPixel(2),
        minWidth: 0,
    },
    email: {
        marginTop: heightPixel(1),
    },
    plan_badge: {
        marginTop: heightPixel(6),
    },
})
