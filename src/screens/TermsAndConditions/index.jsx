import { StyleSheet, View } from "react-native"
import Text from "../../components/Text"
import { APP_NAME } from "../../config/env"
import colors from "../../helpers/colors"
import { LEGAL_EFFECTIVE_DATE, TERMS_AND_CONDITIONS_SECTIONS } from "../../helpers/legal"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"

const TermsAndConditions = () => {
    return (
        <PrimaryLayout scrollable header>
            <View style={styles.container}>
                <View style={styles.intro}>
                    <Text size={20} weight="bold">
                        Terms & Conditions
                    </Text>
                    <Text size={13} color={colors.gray}>
                        Effective {LEGAL_EFFECTIVE_DATE}
                    </Text>
                    <Text size={14} color={colors.dark_gray} style={styles.intro_copy}>
                        The rules for using {APP_NAME}, including accounts, listings, reviews, and community conduct.
                    </Text>
                </View>

                {TERMS_AND_CONDITIONS_SECTIONS.map((section) => (
                    <View key={section.title} style={styles.section}>
                        <Text size={11} weight="semibold" color={colors.gray} style={styles.section_title}>
                            {section.title.toUpperCase()}
                        </Text>
                        <View style={styles.card}>
                            {section.paragraphs.map((paragraph, index) => (
                                <Text
                                    key={`${section.title}-${index}`}
                                    size={14}
                                    color={colors.dark_gray}
                                    style={styles.paragraph}
                                >
                                    {paragraph}
                                </Text>
                            ))}
                        </View>
                    </View>
                ))}
            </View>
        </PrimaryLayout>
    )
}

export default TermsAndConditions

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(18),
        paddingBottom: heightPixel(12),
    },
    intro: {
        gap: heightPixel(6),
    },
    intro_copy: {
        lineHeight: heightPixel(21),
        marginTop: heightPixel(2),
    },
    section: {
        gap: heightPixel(8),
    },
    section_title: {
        letterSpacing: 0.6,
        paddingHorizontal: widthPixel(4),
    },
    card: {
        gap: heightPixel(12),
        paddingHorizontal: widthPixel(14),
        paddingVertical: heightPixel(14),
        borderRadius: heightPixel(16),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
    paragraph: {
        lineHeight: heightPixel(21),
    },
})
