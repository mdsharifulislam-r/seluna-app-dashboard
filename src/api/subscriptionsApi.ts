import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { ApiEnvelope, Paginated, Subscription, SubscriptionsQuery } from './types';

export type CancelMode = 'immediate' | 'period_end';

export const subscriptionsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSubscriptions: build.query<Paginated<Subscription>, SubscriptionsQuery>({
      query: (params) => ({ url: '/admin/subscriptions', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<Subscription[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Subscription', id: 'LIST' },
        ...(result?.data.map((s) => ({ type: 'Subscription' as const, id: s._id })) ?? []),
      ],
    }),
    getSubscription: build.query<Subscription, string>({
      query: (id) => `/subscription/details/${id}`,
      transformResponse: (r: ApiEnvelope<Subscription>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, id) => [{ type: 'Subscription', id }],
    }),
    cancelSubscription: build.mutation<Subscription, { id: string; mode?: CancelMode; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/subscriptions/${id}/cancel`, method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<Subscription>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Subscription', id },
        { type: 'Subscription', id: 'LIST' },
        'Overview',
        'User',
      ],
    }),
    changeSubscriptionPlan: build.mutation<Subscription, { id: string; planId: string }>({
      query: ({ id, planId }) => ({ url: `/admin/subscriptions/${id}/change-plan`, method: 'PATCH', body: { planId } }),
      transformResponse: (r: ApiEnvelope<Subscription>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Subscription', id },
        { type: 'Subscription', id: 'LIST' },
        'Overview',
        'User',
      ],
    }),
  }),
});

export const {
  useGetSubscriptionsQuery,
  useGetSubscriptionQuery,
  useCancelSubscriptionMutation,
  useChangeSubscriptionPlanMutation,
} = subscriptionsApi;
