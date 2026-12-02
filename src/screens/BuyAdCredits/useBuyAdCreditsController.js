import { useStripe } from "@stripe/stripe-react-native"
import { useCallback, useMemo, useState } from "react"
import { STRIPE_PUBLISHABLE_KEY } from "../../config/env"
import { useModal } from "../../contexts/ModalContext"
import {
    useConfirmAdCreditPurchaseMutation,
    useCreateAdCreditPurchaseIntentMutation,
    useGetAdCreditBalanceQuery,
} from "../../redux/apis/AdCredit"

const MIN_QUANTITY = 1
const MAX_QUANTITY = 100

const formatMoney = (cents, currency) => {
    const amount = ((Number(cents) || 0) / 100).toFixed(2)
    return `${String(currency || "aud").toUpperCase()} ${amount}`
}

const useBuyAdCreditsController = () => {
    const { initPaymentSheet, presentPaymentSheet } = useStripe()
    const { showInfoModal } = useModal()
    const [quantity, setQuantity] = useState(1)

    const { data, isLoading, isFetching, refetch } = useGetAdCreditBalanceQuery()
    const [createIntent, { isLoading: is_creating }] = useCreateAdCreditPurchaseIntentMutation()
    const [confirmPurchase, { isLoading: is_confirming }] = useConfirmAdCreditPurchaseMutation()

    const balance = data?.data
    const unit_price_cents = balance?.unit_price_cents ?? 786
    const currency = balance?.currency ?? "aud"
    const ad_credits = balance?.ad_credits ?? 0

    const amount_cents = useMemo(
        () => quantity * unit_price_cents,
        [quantity, unit_price_cents],
    )

    const selectQuantity = useCallback((value) => {
        const next = Math.round(Number(value) || 0)
        if (next < MIN_QUANTITY) {
            setQuantity(MIN_QUANTITY)
            return
        }
        setQuantity(Math.min(MAX_QUANTITY, next))
    }, [])

    const changeQuantity = useCallback((delta) => {
        setQuantity((current) => {
            const next = (current || 0) + delta
            if (next < MIN_QUANTITY) return MIN_QUANTITY
            if (next > MAX_QUANTITY) return MAX_QUANTITY
            return next
        })
    }, [])

    const onPay = useCallback(async () => {
        if (!STRIPE_PUBLISHABLE_KEY) {
            showInfoModal({
                title: "Payments Unavailable",
                message: "Stripe is not configured in this build yet.",
            })
            return
        }

        if (quantity < MIN_QUANTITY) {
            showInfoModal({
                title: "Choose a Quantity",
                message: "Enter how many ad credits you want to buy.",
            })
            return
        }

        try {
            const intent = await createIntent({ quantity }).unwrap()
            const secret = intent?.data?.client_secret
            const payment_intent_id = intent?.data?.payment_intent_id

            if (!secret || !payment_intent_id) {
                showInfoModal({
                    title: "Unable to Start Payment",
                    message: "Please try again.",
                })
                return
            }

            const init = await initPaymentSheet({
                merchantDisplayName: "Jamat Connect",
                paymentIntentClientSecret: secret,
            })

            if (init.error) {
                showInfoModal({
                    title: "Unable to Start Payment",
                    message: init.error.message || "Please try again.",
                })
                return
            }

            const presented = await presentPaymentSheet()

            if (presented.error) {
                if (presented.error.code === "Canceled") return
                showInfoModal({
                    title: "Payment Not Completed",
                    message: presented.error.message || "Please try again.",
                })
                return
            }

            const confirmed = await confirmPurchase({ payment_intent_id }).unwrap()

            showInfoModal({
                title: "Credits Added",
                message: `You now have ${confirmed?.data?.ad_credits ?? ad_credits} ad credits.`,
            })
        } catch (error) {
            showInfoModal({
                title: "Unable to Buy Credits",
                message: error?.data?.message || error?.message || "Please try again.",
            })
        }
    }, [
        quantity,
        createIntent,
        initPaymentSheet,
        presentPaymentSheet,
        confirmPurchase,
        showInfoModal,
        ad_credits,
    ])

    return {
        values: {
            quantity: quantity ? String(quantity) : "",
            ad_credits,
            unit_price_label: formatMoney(unit_price_cents, currency),
            total_label: formatMoney(amount_cents, currency),
            is_loading: isLoading,
            refreshing: isFetching,
            is_paying: is_creating || is_confirming,
        },
        functions: {
            selectQuantity,
            increment: () => changeQuantity(1),
            decrement: () => changeQuantity(-1),
            onPay,
            onRefresh: refetch,
        },
    }
}

export default useBuyAdCreditsController
