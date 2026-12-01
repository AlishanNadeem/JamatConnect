import { baseApi } from "../Base"

export const serviceApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createService: builder.mutation({
            query: (body) => ({
                url: "/service/create",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Services", "MyServices", "BusinessServices"],
        }),
        getMyServices: builder.query({
            query: (params) => ({
                url: "/service/my",
                method: "GET",
                params,
            }),
            providesTags: ["MyServices"],
        }),
        getBusinessServices: builder.query({
            query: ({ id, ...params }) => ({
                url: `/service/business/${id}`,
                method: "GET",
                params,
            }),
            providesTags: ["BusinessServices"],
        }),
        getServiceById: builder.query({
            query: (id) => ({
                url: `/service/get/${id}`,
                method: "GET",
            }),
            providesTags: ["ServiceDetails"],
        }),
        updateService: builder.mutation({
            query: ({ id, body }) => ({
                url: `/service/update/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["Services", "MyServices", "BusinessServices", "ServiceDetails"],
        }),
        deleteService: builder.mutation({
            query: (id) => ({
                url: `/service/delete/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Services", "MyServices", "BusinessServices", "ServiceDetails"],
        }),
        toggleServiceActive: builder.mutation({
            query: (id) => ({
                url: `/service/toggle-active/${id}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Services", "MyServices", "BusinessServices", "ServiceDetails"],
        }),
    }),
})

export const {
    useCreateServiceMutation,
    useGetMyServicesQuery,
    useGetBusinessServicesQuery,
    useGetServiceByIdQuery,
    useUpdateServiceMutation,
    useDeleteServiceMutation,
    useToggleServiceActiveMutation,
} = serviceApi
