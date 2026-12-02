import { useCallback, useMemo, useRef, useState } from "react"
import dayjs from "dayjs"
import { navigate } from "../../helpers/navigation"
import { ROUTES } from "../../helpers/routes"
import { useGetSpecialsQuery } from "../../redux/apis/Special"

const PAGE = {
    COVER: "cover",
    AD: "ad",
    ADVERTISE: "advertise",
}

const isFoodCategory = (special) => {
    const name = String(special?.business?.category?.name || "").toLowerCase()
    return name.includes("food") || name.includes("restaurant") || name.includes("café") || name.includes("cafe")
}

const useBulletinController = () => {
    const list_ref = useRef(null)
    const [page_index, setPageIndex] = useState(0)
    const [page_width, setPageWidth] = useState(0)

    const { data, isLoading, isFetching, isError, refetch } = useGetSpecialsQuery()

    const month_label = useMemo(() => dayjs().format("MMMM YYYY"), [])
    const short_month = useMemo(() => dayjs().format("MMMM"), [])

    const ads = useMemo(() => {
        const list = Array.isArray(data?.data) ? [...data.data] : []
        return list.sort((a, b) => {
            const a_food = isFoodCategory(a) ? 0 : 1
            const b_food = isFoodCategory(b) ? 0 : 1
            if (a_food !== b_food) return a_food - b_food
            return String(a?.business?.name || "").localeCompare(String(b?.business?.name || ""))
        })
    }, [data?.data])

    const pages = useMemo(() => {
        const items = [{ key: "cover", type: PAGE.COVER }]
        ads.forEach((special) => {
            items.push({
                key: String(special._id),
                type: PAGE.AD,
                special,
            })
        })
        items.push({ key: "advertise", type: PAGE.ADVERTISE })
        return items
    }, [ads])

    const onLayoutPager = useCallback((event) => {
        const width = event?.nativeEvent?.layout?.width
        if (width && width !== page_width) setPageWidth(width)
    }, [page_width])

    const onMomentumScrollEnd = useCallback((event) => {
        const width = page_width || event?.nativeEvent?.layoutMeasurement?.width || 1
        const offset = event?.nativeEvent?.contentOffset?.x || 0
        const next = Math.round(offset / width)
        setPageIndex(Math.max(0, Math.min(next, pages.length - 1)))
    }, [page_width, pages.length])

    const goToPage = useCallback((index) => {
        const next = Math.max(0, Math.min(index, pages.length - 1))
        if (!page_width || !list_ref.current) {
            setPageIndex(next)
            return
        }
        list_ref.current.scrollToOffset({ offset: next * page_width, animated: true })
        setPageIndex(next)
    }, [page_width, pages.length])

    const onPrev = useCallback(() => goToPage(page_index - 1), [goToPage, page_index])
    const onNext = useCallback(() => goToPage(page_index + 1), [goToPage, page_index])

    const onViewDeal = useCallback((special_id) => {
        if (!special_id) return
        navigate(ROUTES.SPECIAL_DETAILS, { _id: String(special_id) })
    }, [])

    const onAdvertise = useCallback(() => {
        navigate(ROUTES.MY_BUSINESSES)
    }, [])

    return {
        values: {
            list_ref,
            pages,
            ads_count: ads.length,
            month_label,
            short_month,
            page_index,
            page_width,
            page_label: `${page_index + 1} / ${Math.max(pages.length, 1)}`,
            can_prev: page_index > 0,
            can_next: page_index < pages.length - 1,
            is_loading: isLoading,
            refreshing: isFetching,
            is_error: isError,
            empty: !isLoading && !ads.length,
        },
        functions: {
            onLayoutPager,
            onMomentumScrollEnd,
            onPrev,
            onNext,
            onViewDeal,
            onAdvertise,
            onRefresh: refetch,
        },
    }
}

export default useBulletinController
