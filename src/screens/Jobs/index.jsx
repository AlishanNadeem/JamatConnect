import { StyleSheet, View } from "react-native"
import FlatList from "../../components/FlatList"
import Input from "../../components/Input"
import JobCard from "../../components/JobCard"
import JobFilters, { JobFilterPills } from "../../components/JobFilters"
import SortSheet, { JOB_SORT_OPTIONS, SortBar } from "../../components/SortSheet"
import { heightPixel } from "../../helpers/metrics"
import PrimaryLayout, { TAB_CONTENT_GAP } from "../../layouts/PrimaryLayout"
import useJobsController from "./useJobsController"

const Jobs = () => {

    const { values, functions } = useJobsController()

    return (
        <PrimaryLayout bottom_tab header>
            <View style={styles.container}>
                <Input
                    placeholder="Job title or company"
                    icon="search"
                    value={values.search}
                    onChangeText={functions.onSearchChange}
                />
                <JobFilterPills
                    filters={values.filter_pills}
                    onOpen={functions.onOpenFilter}
                />
                <SortBar
                    count={values.data.length}
                    singular="job"
                    plural="jobs"
                    options={JOB_SORT_OPTIONS}
                    sort={values.sort}
                    onOpen={functions.onOpenSort}
                />
                <FlatList
                    data={values.data}
                    refreshing={values.refreshing}
                    loading_more={values.loading_more}
                    onRefresh={functions.onRefresh}
                    loading={values.is_loading}
                    renderItem={({ item }) => (
                        <JobCard
                            data={item}
                            saved={values.saved_job_ids.includes(String(item._id))}
                            onPress={() => functions.onJobPress(item)}
                            onSave={() => functions.onToggleSave(item)}
                        />
                    )}
                    empty={values.empty}
                    style={styles.list}
                    contentContainerStyle={styles.list_content}
                />
            </View>
            <JobFilters
                visible={Boolean(values.active_filter)}
                filter={values.active_filter}
                onClose={functions.onCloseFilter}
                onApply={functions.onApplyFilter}
            />
            <SortSheet
                visible={values.sort_visible}
                options={JOB_SORT_OPTIONS}
                sort={values.sort}
                onSelect={functions.onSelectSort}
                onClose={functions.onCloseSort}
            />
        </PrimaryLayout>
    )
}

export default Jobs

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minHeight: heightPixel(200),
        gap: heightPixel(12),
    },
    list: {
        flex: 1,
    },
    list_content: {
        paddingBottom: TAB_CONTENT_GAP,
    },
})
