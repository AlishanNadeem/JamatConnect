import { Platform } from 'react-native'

// Plus Jakarta Sans. The names are the fonts' PostScript names, which match the file
// names, so the same value works on iOS and Android.
const fonts = {
    primary: {
        bold: Platform.select({
            ios: 'PlusJakartaSans-Bold',
            android: 'PlusJakartaSans-Bold',
        }),
        semibold: Platform.select({
            ios: 'PlusJakartaSans-SemiBold',
            android: 'PlusJakartaSans-SemiBold',
        }),
        medium: Platform.select({
            ios: 'PlusJakartaSans-Medium',
            android: 'PlusJakartaSans-Medium',
        }),
        regular: Platform.select({
            ios: 'PlusJakartaSans-Regular',
            android: 'PlusJakartaSans-Regular',
        }),
    },
}

export default fonts
