import { City, Country, State } from "country-state-city"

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
    // Require both codes. Loading every city in a country (e.g. ~20k for US)
    // allocates tens of MB synchronously and can OOM the app on step mount.
    if (!country_code || !state_code) return []

    const cities = City.getCitiesOfState(country_code, state_code)

    return (cities ?? []).map((city) => ({
        label: city.name,
        value: city.name,
    }))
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
