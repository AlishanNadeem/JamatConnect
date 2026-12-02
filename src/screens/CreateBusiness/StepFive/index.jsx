import { useState } from "react"
import { StyleSheet, View } from "react-native"
import Button from "../../../components/Button"
import Icon from "../../../components/Icon"
import Input from "../../../components/Input"
import Row from "../../../components/Row"
import Text from "../../../components/Text"
import Touchable from "../../../components/Touchable"
import colors from "../../../helpers/colors"
import { heightPixel, widthPixel } from "../../../helpers/metrics"

const empty_draft = {
    name: "",
    price: "",
    description: "",
}

const formatPrice = (price) => {
    const amount = Number(price)
    if (Number.isNaN(amount)) return ""

    return new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount)
}

const StepFive = ({ formik, onAddService, onRemoveService }) => {
    const [draft, setDraft] = useState(empty_draft)
    const [errors, setErrors] = useState({})

    const services = formik.values.services || []

    const onChangeDraft = (field, value) => {
        setDraft((current) => ({ ...current, [field]: value }))
        if (errors[field]) {
            setErrors((current) => {
                const next = { ...current }
                delete next[field]
                return next
            })
        }
    }

    const onAdd = () => {
        const name = draft.name.trim()
        const description = draft.description.trim()
        const price = Number(draft.price)
        const next_errors = {}

        if (name.length < 2) next_errors.name = "Name must be at least 2 characters"
        if (description.length < 10) next_errors.description = "Description must be at least 10 characters"
        if (draft.price === "" || Number.isNaN(price)) next_errors.price = "Enter a valid price"
        else if (price < 0) next_errors.price = "Price cannot be negative"

        if (Object.keys(next_errors).length) {
            setErrors(next_errors)
            return
        }

        onAddService({ name, description, price })
        setDraft(empty_draft)
        setErrors({})
    }

    return (
        <View style={styles.container}>
            <View style={styles.intro}>
                <Text size={14} weight="semibold">
                    Services (optional)
                </Text>
                <Text size={12} color={colors.gray}>
                    Add what you offer now, or skip and manage services later from your business page.
                </Text>
            </View>

            {services.length ? (
                <View style={styles.list}>
                    {services.map((service, index) => (
                        <View key={`${service.name}-${index}`} style={styles.card}>
                            <View style={styles.card_body}>
                                <Row align="center" justify="space-between" gap={10}>
                                    <Text size={14} weight="semibold" lines={1} style={styles.card_name}>
                                        {service.name}
                                    </Text>
                                    <Text size={14} weight="bold" color={colors.primary}>
                                        {formatPrice(service.price)}
                                    </Text>
                                </Row>
                                <Text size={12} color={colors.dark_gray} lines={2}>
                                    {service.description}
                                </Text>
                            </View>
                            <Touchable
                                onPress={() => onRemoveService(index)}
                                style={styles.remove}
                                hitSlop={8}
                            >
                                <Icon name="trash-2" size={16} color={colors.danger} />
                            </Touchable>
                        </View>
                    ))}
                </View>
            ) : (
                <View style={styles.empty}>
                    <Text size={13} color={colors.gray} align="center">
                        No services added yet.
                    </Text>
                </View>
            )}

            <View style={styles.form}>
                <Text size={13} weight="semibold">
                    Add a service
                </Text>
                <Input
                    label="Service name"
                    placeholder="e.g. Personal training session"
                    value={draft.name}
                    onChangeText={(value) => onChangeDraft("name", value)}
                    error={errors.name}
                />
                <Input
                    type="number"
                    label="Price"
                    placeholder="Enter price"
                    value={draft.price}
                    onChangeText={(value) => onChangeDraft("price", value)}
                    error={errors.price}
                />
                <Input
                    type="textarea"
                    label="Description"
                    placeholder="Describe what’s included"
                    value={draft.description}
                    onChangeText={(value) => onChangeDraft("description", value)}
                    error={errors.description}
                />
                <Button type="secondary" onPress={onAdd}>
                    Add service
                </Button>
            </View>
        </View>
    )
}

export default StepFive

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(16),
    },
    intro: {
        gap: heightPixel(4),
    },
    list: {
        gap: heightPixel(10),
    },
    empty: {
        paddingVertical: heightPixel(16),
        paddingHorizontal: widthPixel(12),
        borderRadius: widthPixel(12),
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        backgroundColor: colors.white,
    },
    card: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: widthPixel(10),
        paddingHorizontal: widthPixel(12),
        paddingVertical: heightPixel(12),
        borderRadius: widthPixel(12),
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.light_gray,
        backgroundColor: colors.white,
    },
    card_body: {
        flex: 1,
        gap: heightPixel(4),
        minWidth: 0,
    },
    card_name: {
        flex: 1,
        minWidth: 0,
    },
    remove: {
        paddingTop: heightPixel(2),
    },
    form: {
        gap: heightPixel(12),
        paddingTop: heightPixel(4),
    },
})
