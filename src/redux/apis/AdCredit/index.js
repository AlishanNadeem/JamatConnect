import { baseApi } from "../Base"

export const adCreditApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAdCreditBalance: builder.query({
            query: () => ({
                url: "/ad-credits/balance",
                method: "GET",
            }),
            providesTags: ["AdCredits"],
        }),
        createAdCreditPurchaseIntent: builder.mutation({
            query: (body) => ({
                url: "/ad-credits/purchase-intent",
                method: "POST",
                body,
            }),
        }),
        confirmAdCreditPurchase: builder.mutation({
            query: (body) => ({
                url: "/ad-credits/confirm",
                method: "POST",
                body,
            }),
            invalidatesTags: ["AdCredits"],
        }),
    }),
})

export const {
    useGetAdCreditBalanceQuery,
    useCreateAdCreditPurchaseIntentMutation,
    useConfirmAdCreditPurchaseMutation,
} = adCreditApi
