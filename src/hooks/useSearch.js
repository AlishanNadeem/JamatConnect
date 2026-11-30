import { useState, useEffect, useCallback } from "react"

const delay = 500

const useSearch = () => {

    const [search, setSearch] = useState("")
    const [debounced, setDebounced] = useState("")

    useEffect(() => {
        const trimmed = search.trim()

        // Emptied (e.g. with the cross): update straight away instead of waiting.
        if (!trimmed) {
            setDebounced("")
            return
        }

        const handler = setTimeout(() => {
            setDebounced(trimmed)
        }, delay)

        return () => clearTimeout(handler)
    }, [search, delay])

    const onChange = useCallback((text) => {
        setSearch(text)
    }, [])

    return {
        search,
        debounced,
        onChange,
    }
}

export default useSearch