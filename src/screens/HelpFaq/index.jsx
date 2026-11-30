import { useCallback, useEffect, useState } from "react"
import { StyleSheet, View } from "react-native"
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated"
import Icon from "../../components/Icon"
import Row from "../../components/Row"
import Text from "../../components/Text"
import Touchable from "../../components/Touchable"
import { APP_NAME } from "../../config/env"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import PrimaryLayout from "../../layouts/PrimaryLayout"

// Draft answers based on how the app works today. Have the client review the wording before release.
const FAQ_SECTIONS = [
    {
        title: "Getting started",
        items: [
            {
                question: `How do I join ${APP_NAME}?`,
                answer: `${APP_NAME} is invite-only. Ask an existing member for their referral code and enter it when you sign up. This keeps the community trusted.`,
            },
            {
                question: "How do I invite someone?",
                answer: "Go to More → Referrals and share your referral code. Everyone you invite is linked to you.",
            },
        ],
    },
    {
        title: "Specials",
        items: [
            {
                question: "How do I redeem a special?",
                answer: "Open the deal and tap Redeem now. You get a one-time code and QR code. Show it to staff at the business so they can validate it.",
            },
            {
                question: "Can I use a code more than once?",
                answer: "No. Each code works once, and you can redeem each deal once.",
            },
            {
                question: "How long do specials run?",
                answer: "Specials run for 30 days and are removed automatically when they end. Businesses can edit a special for 24 hours after posting it.",
            },
        ],
    },
    {
        title: "Businesses & reviews",
        items: [
            {
                question: "How do I list my business?",
                answer: "Go to More → My Businesses and add your business. Every business is checked before it appears in the directory.",
            },
            {
                question: "How do I leave a review?",
                answer: "Open a business page and tap Leave a Review. You can leave one review per business. To change it, delete your review and write a new one.",
            },
        ],
    },
    {
        title: "Jobs",
        items: [
            {
                question: "How do I apply for a job?",
                answer: "Open the job and tap Apply. The employer is notified and can see your application.",
            },
        ],
    },
    {
        title: "Marketplace",
        items: [
            {
                question: "How long do listings stay up?",
                answer: "Listings stay up for 30 days. You'll get a reminder before yours expires, and you can renew it from My Listings.",
            },
            {
                question: "How do I contact a seller?",
                answer: "Open the listing and use the seller's contact details. Meet in a public place and check the item before paying.",
            },
        ],
    },
]

const OPEN_DURATION = 240
const TIMING = { duration: OPEN_DURATION, easing: Easing.out(Easing.cubic) }

// Question row with an answer that slides open: the answer's height is measured once,
// then the wrapper animates between 0 and that height while the chevron rotates.
const FaqItem = ({ question, answer, open, onToggle }) => {

    const [answer_height, setAnswerHeight] = useState(0)
    const progress = useSharedValue(open ? 1 : 0)

    useEffect(() => {
        progress.value = withTiming(open ? 1 : 0, TIMING)
    }, [open, progress])

    const answer_style = useAnimatedStyle(() => ({
        height: progress.value * answer_height,
        opacity: progress.value,
    }))

    const chevron_style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${progress.value * 180}deg` }],
    }))

    return (
        <Touchable onPress={onToggle}>
            <View style={styles.item}>
                <Row align="center" justify="space-between" gap={widthPixel(12)}>
                    <Text size={14} weight="medium" style={styles.question}>
                        {question}
                    </Text>
                    <Animated.View style={chevron_style}>
                        <Icon name="chevron-down" size={16} color={colors.gray} />
                    </Animated.View>
                </Row>

                <Animated.View style={[styles.answer_wrap, answer_style]}>
                    {/* Laid out at full height (positioned absolutely) so it can be measured while hidden. */}
                    <View
                        style={styles.answer_measure}
                        onLayout={(event) => setAnswerHeight(event.nativeEvent.layout.height)}
                    >
                        <Text size={13} color={colors.dark_gray} style={styles.answer}>
                            {answer}
                        </Text>
                    </View>
                </Animated.View>
            </View>
        </Touchable>
    )
}

const HelpFaq = () => {

    const [open_key, setOpenKey] = useState(null)

    // One answer open at a time; tapping it again closes it.
    const onToggle = useCallback((key) => {
        setOpenKey((current) => (current === key ? null : key))
    }, [])

    return (
        <PrimaryLayout scrollable header>
            <View style={styles.content}>
                {FAQ_SECTIONS.map((section) => (
                    <View key={section.title} style={styles.section}>
                        <Text size={11} weight="semibold" color={colors.gray} style={styles.section_title}>
                            {section.title.toUpperCase()}
                        </Text>
                        <View style={styles.card}>
                            {section.items.map((item, index) => {
                                const key = `${section.title}-${index}`
                                return (
                                    <View key={key}>
                                        {index > 0 ? <View style={styles.divider} /> : null}
                                        <FaqItem
                                            question={item.question}
                                            answer={item.answer}
                                            open={open_key === key}
                                            onToggle={() => onToggle(key)}
                                        />
                                    </View>
                                )
                            })}
                        </View>
                    </View>
                ))}

                <Touchable onPress={() => navigate(ROUTES.CONTACT_US)}>
                    <Row align="center" gap={widthPixel(12)} style={styles.contact}>
                        <Icon name="mail" size={20} color={colors.primary} />
                        <View style={styles.contact_text}>
                            <Text size={14} weight="medium">
                                Still need help?
                            </Text>
                            <Text size={12} color={colors.gray}>
                                Contact us and we'll get back to you.
                            </Text>
                        </View>
                        <Icon name="chevron-right" size={16} color={colors.gray} />
                    </Row>
                </Touchable>
            </View>
        </PrimaryLayout>
    )
}

export default HelpFaq

const styles = StyleSheet.create({
    content: {
        gap: heightPixel(16),
        paddingTop: heightPixel(8),
        paddingBottom: heightPixel(24),
    },
    section: {
        gap: heightPixel(8),
    },
    section_title: {
        letterSpacing: 0.6,
        paddingHorizontal: widthPixel(4),
    },
    card: {
        backgroundColor: colors.white,
        borderRadius: heightPixel(16),
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        overflow: "hidden",
    },
    item: {
        paddingHorizontal: widthPixel(16),
        paddingVertical: heightPixel(13),
    },
    question: {
        flex: 1,
    },
    answer_wrap: {
        overflow: "hidden",
    },
    answer_measure: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        paddingTop: heightPixel(8),
    },
    answer: {
        lineHeight: heightPixel(20),
    },
    divider: {
        height: heightPixel(1),
        backgroundColor: colors.light_gray,
        marginHorizontal: widthPixel(16),
    },
    contact: {
        backgroundColor: colors.white,
        borderRadius: heightPixel(16),
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
        paddingHorizontal: widthPixel(16),
        paddingVertical: heightPixel(14),
    },
    contact_text: {
        flex: 1,
        gap: heightPixel(2),
    },
})
