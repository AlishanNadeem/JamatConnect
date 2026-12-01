import { cloneElement, isValidElement, memo } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import colors from '../../helpers/colors';
import { font, heightPixel, widthPixel } from '../../helpers/metrics';
import { global_styles } from '../../helpers/styles';
import Icon from '../Icon';
import Row from '../Row';
import Text from '../Text';
import Touchable from '../Touchable';

// md matches the input height (46) so buttons and fields line up on forms.
const BUTTON_SIZES = {
    sm: { height: heightPixel(36), font_size: 12, padding_horizontal: widthPixel(14) },
    md: { height: heightPixel(46), font_size: 14, padding_horizontal: widthPixel(18) },
    lg: { height: heightPixel(54), font_size: 16, padding_horizontal: widthPixel(22) },
};

const BUTTON_TYPES = {
    primary: {
        background: [colors.primary, colors.primary],
        color: colors.white,
        border_color: colors.transparent,
    },
    secondary: {
        background: [colors.white, colors.white],
        color: colors.primary,
        border_color: colors.primary,
    },
    muted: {
        background: [colors.light_gray, colors.light_gray],
        color: colors.dark_gray,
        border_color: colors.transparent,
    },
    transparent: {
        background: [colors.transparent, colors.transparent],
        color: colors.white,
        border_color: colors.white,
    },
    danger: {
        background: [colors.danger, colors.danger],
        color: colors.white,
        border_color: colors.transparent,
    },
    black: {
        background: [colors.black, colors.black],
        color: colors.white,
        border_color: colors.white,
    },
    whatsapp: {
        background: [colors.whatsapp, colors.whatsapp],
        color: colors.white,
        border_color: colors.transparent,
    },
}

const Button = ({
    children,
    onPress,
    size = 'md',
    type = 'primary',
    disabled = false,
    loading = false,
    icon,
    rounded,
    style = {}
}) => {

    const button_size = BUTTON_SIZES[size]
    const button_type = BUTTON_TYPES[type]
    const border_radius_config = {
        quarter: heightPixel(button_size.height / 8),
        half: heightPixel(button_size.height / 4),
        full: heightPixel(button_size.height / 2),
    }

    const border_radius = rounded ? border_radius_config[rounded] : heightPixel(8)

    return (
        <Touchable onPress={onPress} disabled={disabled || loading} >
            <LinearGradient
                colors={button_type.background}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                    styles.button,
                    style,
                    {
                        height: button_size.height,
                        borderColor: button_type.border_color,
                        borderRadius: border_radius,
                    },
                ]}
            >
                {
                    loading ? (
                        <ActivityIndicator color={button_type.color} />
                    ) : (
                        <Row
                            align='center'
                            justify='center'
                            gap={8}
                            style={[
                                styles.content,
                                global_styles.auto_width,
                                { paddingHorizontal: button_size.padding_horizontal },
                            ]}
                        >
                            {typeof icon === "string" ? (
                                <Icon name={icon} size={button_size.font_size + 6} color={button_type.color} />
                            ) : isValidElement(icon) ? (
                                cloneElement(icon, {
                                    size: icon.props.size ?? button_size.font_size + 6,
                                    color: icon.props.color ?? button_type.color,
                                })
                            ) : icon ? (
                                <Icon source={icon} size={button_size.font_size + 6} color={button_type.color} />
                            ) : null}
                            {children ? (
                                <Text
                                    align='center'
                                    size={button_size.font_size}
                                    color={button_type.color}
                                    weight='semibold'
                                    style={[
                                        styles.label,
                                        { lineHeight: font(button_size.font_size) },
                                    ]}
                                >
                                    {children}
                                </Text>
                            ) : null}
                        </Row>
                    )
                }
            </LinearGradient>
        </Touchable>
    );
};

export default memo(Button);

const styles = StyleSheet.create({
    button: {
        width: "100%",
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderRadius: heightPixel(8),
        borderWidth: heightPixel(1),
    },
    content: {
        flex: 1,
        height: "100%",
        alignSelf: "center",
    },
    label: {
        textAlignVertical: "center",
        includeFontPadding: false,
    },
});