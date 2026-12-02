import { baseApi } from "../Base"

export const billboardApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getActiveBillboard: builder.query({
            query: () => ({
                url: "/billboard/active",
                method: "GET",
            }),
            providesTags: ["BillboardActive"],
        }),
        getActiveBillboards: builder.query({
            query: () => ({
                url: "/billboard/active-all",
                method: "GET",
            }),
            providesTags: ["BillboardActive"],
        }),
        getBillboardPricing: builder.query({
            query: () => ({
                url: "/billboard/pricing",
                method: "GET",
            }),
            providesTags: ["BillboardPricing"],
        }),
        getMyBillboard: builder.query({
            query: (params) => ({
                url: "/billboard/my",
                method: "GET",
                params,
            }),
            providesTags: ["MyBillboard"],
        }),
        createBillboardPurchaseIntent: builder.mutation({
            query: (body) => ({
                url: "/billboard/purchase-intent",
                method: "POST",
                body,
            }),
        }),
        confirmBillboardPurchase: builder.mutation({
            query: (body) => ({
                url: "/billboard/confirm",
                method: "POST",
                body,
            }),
            invalidatesTags: ["BillboardActive", "MyBillboard"],
        }),
        claimBillboard: builder.mutation({
            query: (body) => ({
                url: "/billboard/claim",
                method: "POST",
                body,
            }),
            invalidatesTags: ["BillboardActive", "MyBillboard"],
        }),
    }),
})

export const {
    useGetActiveBillboardQuery,
    useGetActiveBillboardsQuery,
    useGetBillboardPricingQuery,
    useGetMyBillboardQuery,
    useCreateBillboardPurchaseIntentMutation,
    useConfirmBillboardPurchaseMutation,
    useClaimBillboardMutation,
} = billboardApi
