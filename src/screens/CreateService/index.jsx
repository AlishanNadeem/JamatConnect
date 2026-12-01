import { useNavigation } from "@react-navigation/native"
import { useLayoutEffect } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import Button from "../../components/Button"
import Input from "../../components/Input"
import KeyboardAvoidingWrapper from "../../components/KeyboardAvoidingWrapper"
import HeaderTitle from "../../components/Navigation/HeaderTitle"
import colors from "../../helpers/colors"
import { heightPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useCreateServiceController from "./useCreateServiceController"

const CreateService = () => {
    const navigation = useNavigation()
    const { values } = useCreateServiceController()
    const { formik } = values

    useLayoutEffect(() => {
        if (!values.is_edit) return
        navigation.setOptions({
            headerTitle: () => <HeaderTitle title="Edit Service" has_back_button />,
        })
    }, [navigation, values.is_edit])

    if (values.service_loading) {
        return (
            <PrimaryLayout header>
                <View style={styles.loader}>
                    <ActivityIndicator color={colors.primary} size="large" />
                </View>
            </PrimaryLayout>
        )
    }

    return (
        <PrimaryLayout header>
            <KeyboardAvoidingWrapper>
                <View style={styles.container}>
                    <View style={styles.fields}>
                        <Input
                            required
                            label="Service name"
                            placeholder="e.g. Personal training session"
                            value={formik.values.name}
                            onChangeText={formik.handleChange("name")}
                            onBlur={formik.handleBlur("name")}
                            error={formik.touched.name && formik.errors.name}
                        />
                        <Input
                            required
                            type="number"
                            label="Price"
                            placeholder="Enter price"
                            value={formik.values.price}
                            onChangeText={formik.handleChange("price")}
                            onBlur={formik.handleBlur("price")}
                            error={formik.touched.price && formik.errors.price}
                        />
                        <Input
                            required
                            type="textarea"
                            label="Description"
                            placeholder="Describe what’s included"
                            value={formik.values.description}
                            onChangeText={formik.handleChange("description")}
                            onBlur={formik.handleBlur("description")}
                            error={formik.touched.description && formik.errors.description}
                        />
                    </View>
                    <Button loading={values.is_submitting} onPress={formik.handleSubmit}>
                        {values.is_edit ? "Save Changes" : "Add Service"}
                    </Button>
                </View>
            </KeyboardAvoidingWrapper>
        </PrimaryLayout>
    )
}

export default CreateService

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: heightPixel(80),
    },
    container: {
        flex: 1,
        gap: heightPixel(16),
        paddingBottom: heightPixel(24),
    },
    fields: {
        gap: heightPixel(12),
    },
})
