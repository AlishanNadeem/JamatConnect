import { useCallback, useMemo, useState } from "react"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import useSearch from "../../hooks/useSearch"
import { useGetActiveBillboardsQuery } from "../../redux/apis/Billboard"
import { useGetBusinessCategoriesQuery } from "../../redux/apis/BusinessCategory"
import { useGetSpecialsQuery } from "../../redux/apis/Special"

const useSpecialsController = () => {
    const { search, debounced, onChange } = useSearch()
    const [category, setCategory] = useState("")

    const { data: categories_response } = useGetBusinessCategoriesQuery()

    const category_options = useMemo(() =>
        (categories_response?.data ?? []).map((item) => ({
            label: item.name,
            value: String(item._id),
        })),
        [categories_response])

    const category_name = category_options.find((option) => option.value === category)?.label

    const query_params = useMemo(() => {
        const query = {}
        if (debounced) query.search = debounced
        if (category) query.category = category
        return query
    }, [debounced, category])

    const {
        data,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useGetSpecialsQuery(query_params)

    const {
        data: billboards_response,
        refetch: refetch_billboards,
    } = useGetActiveBillboardsQuery()

    const billboards = useMemo(
        () => (billboards_response?.data ?? []).filter((slot) => slot?.special),
        [billboards_response],
    )

    const onRefresh = useCallback(() => {
        refetch()
        refetch_billboards()
    }, [refetch, refetch_billboards])

    const onBillboardPress = useCallback((slot) => {
        const special_id = slot?.special?._id
        if (!special_id) return
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(special_id) })
    }, [])

    // Category pills under the search bar; "" means All.
    const onSelectCategory = useCallback((value) => {
        setCategory(value ? String(value) : "")
    }, [])

    const onSpecialPress = useCallback((item) => {
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(item._id) })
    }, [])

    return {
        values: {
            data: data?.data ?? [],
            search,
            billboards,
            category,
            category_options,
            is_loading: isLoading,
            refreshing: isFetching,
            loading_more: false,
            empty: isError
                ? {
                    title: "Something Went Wrong",
                    description: "Pull to refresh and try again.",
                }
                : debounced
                    ? {
                        title: "No Specials Found",
                        description: "Try a different search.",
                    }
                    : category
                        ? {
                            title: `No ${category_name || "Specials"} Deals Yet`,
                            description: "Check back soon.",
                        }
                        : {
                            title: "No Specials Yet",
                            description: "Deals from community businesses will show up here.",
                        },
        },
        functions: {
            onSearchChange: onChange,
            onRefresh,
            onSpecialPress,
            onBillboardPress,
            onSelectCategory,
        },
    }
}

export default useSpecialsController
