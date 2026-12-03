import Country from "country-state-city/lib/cjs/country"
import State from "country-state-city/lib/cjs/state"

// city.json rows are [name, countryCode, stateCode, latitude, longitude].
// The package's getCitiesOfState() first turns every city in the world into
// an object. Filter the raw rows instead, and only after a state is chosen.
let city_rows = null
const city_cache = new Map()

const loadCityRows = () => {
    if (!city_rows) {
        city_rows = require("country-state-city/lib/cjs/assets/city.json")
    }
    return city_rows
}

const toOption = (item) => ({
    label: item.name,
    value: item.isoCode,
})

export const getCountryOptions = () =>
    Country.getAllCountries().map(toOption)

export const getStateOptions = (country_code) => {
    if (!country_code) return []
    return State.getStatesOfCountry(country_code).map(toOption)
}

export const getCityOptions = (country_code, state_code) => {
    if (!country_code || !state_code) return []

    const cache_key = `${country_code}|${state_code}`
    const cached = city_cache.get(cache_key)
    if (cached) return cached

    const options = []
    for (const row of loadCityRows()) {
        if (row[1] !== country_code || row[2] !== state_code) continue
        options.push({ label: row[0], value: row[0] })
    }
    options.sort((a, b) => a.label.localeCompare(b.label))
    city_cache.set(cache_key, options)
    return options
}

export const getCountryName = (country_code) =>
    Country.getCountryByCode(country_code)?.name ?? ""

export const getStateName = (country_code, state_code) =>
    State.getStateByCodeAndCountry(state_code, country_code)?.name ?? ""

export const getCountryCodeByName = (name) => {
    if (!name) return ""
    return Country.getAllCountries().find((country) => country.name === name)?.isoCode ?? ""
}

export const getStateCodeByName = (country_code, name) => {
    if (!country_code || !name) return ""
    return State.getStatesOfCountry(country_code).find((state) => state.name === name)?.isoCode ?? ""
}
