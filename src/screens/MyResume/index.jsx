import { StyleSheet, View } from "react-native"
import ResumeCard from "../../components/ResumeCard"
import Text from "../../components/Text"
import colors from "../../helpers/colors"
import { heightPixel, widthPixel } from "../../helpers/metrics"
import PrimaryLayout from "../../layouts/PrimaryLayout"
import useMyResumeController from "./useMyResumeController"

const MyResume = () => {

    const { values, functions } = useMyResumeController()

    return (
        <PrimaryLayout scrollable header>
            <View style={styles.container}>
                <Text size={14} color={colors.dark_gray}>
                    Add your resume so businesses can see it when you apply for their jobs. It's optional, and only businesses you apply to can view it.
                </Text>

                <View style={styles.card}>
                    <ResumeCard
                        resume={values.resume}
                        onView={functions.onView}
                        onUpload={functions.onPick}
                        onRemove={functions.onRemove}
                        is_opening={values.is_opening}
                        is_uploading={values.is_uploading}
                        is_deleting={values.is_deleting}
                    />
                </View>

                <Text size={12} color={colors.gray}>
                    PDF only, up to 5 MB. If you replace or remove your resume, businesses you've already applied to will still see the version you sent them.
                </Text>
            </View>
        </PrimaryLayout>
    )
}

export default MyResume

const styles = StyleSheet.create({
    container: {
        gap: heightPixel(20),
        paddingVertical: heightPixel(10),
    },
    card: {
        padding: widthPixel(16),
        borderRadius: heightPixel(16),
        backgroundColor: colors.white,
        borderWidth: heightPixel(1),
        borderColor: colors.light_gray,
    },
})
