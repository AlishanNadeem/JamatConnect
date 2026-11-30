import { memo, useEffect, useState } from 'react'
import { Image, View } from 'react-native'
import colors from '../../helpers/colors'
import { heightPixel } from '../../helpers/metrics'
import Text from '../Text'

const AVATAR_COLORS = [
    '#1E88E5',
    '#E53935',
    '#43A047',
    '#8E24AA',
    '#F4511E',
    '#00897B',
    '#3949AB',
    '#D81B60',
    '#6D4C41',
    '#546E7A',
]

export const getInitials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean)
    if (!parts.length) return '?'
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// Same name always gets the same color.
export const getAvatarColor = (name = '') => {
    let hash = 0
    for (const char of String(name)) {
        hash = (hash * 31 + char.charCodeAt(0)) | 0
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const hasImage = (source) => {
    if (!source) return false
    if (typeof source === 'number') return true
    return Boolean(source.uri)
}

/**
 * Shows the user's photo when there is one, otherwise their initials on a colored circle.
 * `source` is an Image source ({ uri } or require()); `name` is used for the initials and color.
 */
const Avatar = ({
    source,
    name,
    initials,
    size = 48,
    border,
}) => {

    const [failed, setFailed] = useState(false)

    const uri = typeof source === 'object' ? source?.uri : source

    // A new photo gets a fresh chance to load.
    useEffect(() => {
        setFailed(false)
    }, [uri])

    const new_size = heightPixel(size)
    const show_image = hasImage(source) && !failed

    const container_style = {
        width: new_size,
        height: new_size,
        borderRadius: new_size / 2,
        borderWidth: border ? heightPixel(1.5) : 0,
        borderColor: border || colors.transparent,
        backgroundColor: show_image ? colors.background : getAvatarColor(name || initials),
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    }

    return (
        <View style={container_style}>
            {show_image ? (
                <Image
                    source={source}
                    onError={() => setFailed(true)}
                    style={{
                        width: '100%',
                        height: '100%',
                        resizeMode: 'cover',
                    }}
                />
            ) : (
                <Text size={Math.round(size * 0.4)} weight="semibold" color={colors.white}>
                    {initials || getInitials(name)}
                </Text>
            )}
        </View>
    )
}

export default memo(Avatar)
