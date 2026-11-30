import { useCallback, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { DEFAULT_SORT } from "../../components/SortSheet"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import useSearch from "../../hooks/useSearch"
import { useGetBusinessCategoriesQuery } from "../../redux/apis/BusinessCategory"
import { useGetJobsQuery } from "../../redux/apis/Job"
import { useToggleSavedJobMutation } from "../../redux/apis/User"
import { selectEmploymentTypes, selectSavedJobIds, selectWorkplaceTypes } from "../../redux/selectors"
import { toggleSavedJob } from "../../redux/slices/general.slice"

// Type, Work type and Classification are multi-select (arrays); Listed is single (days as a string).
const EMPTY_FILTERS = {
    employment_type: [],
    workplace_type: [],
    category: [],
    listed: "",
}

// "Listed" options as in the prototype; the value is a number of days.
const LISTED_OPTIONS = [
    { label: "Any time", value: "" },
    { label: "Last 24 hours", value: "1" },
    { label: "Last 3 days", value: "3" },
    { label: "Last 7 days", value: "7" },
    { label: "Last 14 days", value: "14" },
]

const useJobsController = () => {

    const { search, debounced, onChange } = useSearch()
    const [open_filter, setOpenFilter] = useState(null)
    const [filters, setFilters] = useState(EMPTY_FILTERS)
    const [sort, setSort] = useState(DEFAULT_SORT)
    const [sort_visible, setSortVisible] = useState(false)
    const dispatch = useDispatch()
    const employment_type_options = useSelector(selectEmploymentTypes)
    const workplace_type_options = useSelector(selectWorkplaceTypes)
    const saved_job_ids = useSelector(selectSavedJobIds)
    const [toggleSaved] = useToggleSavedJobMutation()
    const { data: categories_response } = useGetBusinessCategoriesQuery()

    // Classification uses the business categories; jobs are filtered by their business's category.
    const category_options = useMemo(() =>
        (categories_response?.data ?? []).map((category) => ({
            label: category.name,
            value: String(category._id),
        })),
        [categories_response])

    const query_params = useMemo(() => {
        const query = {}
        if (debounced) query.search = debounced
        // Several values are sent comma separated, e.g. employment_type=full_time,casual
        if (filters.employment_type.length) query.employment_type = filters.employment_type.join(",")
        if (filters.workplace_type.length) query.workplace_type = filters.workplace_type.join(",")
        if (filters.category.length) query.category = filters.category.join(",")
        if (filters.listed) query.listed = filters.listed
        if (sort !== DEFAULT_SORT) query.sort = sort
        return query
    }, [debounced, filters, sort])

    const {
        data,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useGetJobsQuery(query_params)

    const has_active_filters = Boolean(
        filters.employment_type.length
        || filters.workplace_type.length
        || filters.category.length
        || filters.listed
    )
    const has_filters = Boolean(debounced || has_active_filters)

    const filter_pills = useMemo(() => [
        {
            key: "employment_type",
            label: "Type",
            title: "Job type",
            options: employment_type_options ?? [],
            multi: true,
            value: filters.employment_type,
        },
        {
            key: "workplace_type",
            label: "Work type",
            title: "Work type",
            options: workplace_type_options ?? [],
            multi: true,
            value: filters.workplace_type,
        },
        {
            key: "category",
            label: "Classification",
            title: "Classification",
            options: category_options,
            multi: true,
            value: filters.category,
        },
        {
            key: "listed",
            label: "Listed",
            title: "Listed",
            active_label: filters.listed ? `Last ${filters.listed}d` : "",
            options: LISTED_OPTIONS,
            value: filters.listed,
        },
    ], [employment_type_options, workplace_type_options, category_options, filters])

    const active_filter = filter_pills.find((filter) => filter.key === open_filter) ?? null

    const onRefresh = useCallback(() => {
        refetch()
    }, [refetch])

    const onOpenFilter = useCallback((key) => {
        setOpenFilter(key)
    }, [])

    const onCloseFilter = useCallback(() => {
        setOpenFilter(null)
    }, [])

    const onApplyFilter = useCallback((key, value) => {
        setFilters((current) => ({
            ...current,
            [key]: Array.isArray(value) ? value.map(String) : (value ? String(value) : ""),
        }))
    }, [])

    const onOpenSort = useCallback(() => {
        setSortVisible(true)
    }, [])

    const onCloseSort = useCallback(() => {
        setSortVisible(false)
    }, [])

    const onSelectSort = useCallback((value) => {
        setSort(value || DEFAULT_SORT)
    }, [])

    const onJobPress = useCallback((item) => {
        navigate(ROUTES.JOB_DETAILS, { _id: String(item._id) })
    }, [])

    const onToggleSave = useCallback((job) => {
        const id = String(job._id)
        dispatch(toggleSavedJob(id))
        toggleSaved(id).unwrap().catch(() => {
            dispatch(toggleSavedJob(id))
        })
    }, [dispatch, toggleSaved])

    return {
        values: {
            data: data?.data ?? [],
            search,
            filter_pills,
            active_filter,
            sort,
            sort_visible,
            saved_job_ids,
            is_loading: isLoading,
            refreshing: isFetching,
            loading_more: false,
            empty: isError
                ? {
                    title: "Something Went Wrong",
                    description: "Pull to refresh and try again.",
                }
                : has_filters
                    ? {
                        title: "No Results Found",
                        description: "Try a different search or filter.",
                    }
                    : {
                        title: "No Jobs Yet",
                        description: "Job listings will appear here.",
                    },
        },
        functions: {
            onRefresh,
            onSearchChange: onChange,
            onOpenFilter,
            onCloseFilter,
            onApplyFilter,
            onOpenSort,
            onCloseSort,
            onSelectSort,
            onJobPress,
            onToggleSave,
        },
    }
}

export default useJobsController
