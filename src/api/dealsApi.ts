import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { ApiEnvelope, Deal, ListParams, Paginated } from './types';

export const dealsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getDeals: build.query<Paginated<Deal>, ListParams>({
      query: (params) => ({ url: '/deal', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<Deal[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Deal', id: 'LIST' },
        ...(result?.data.map((d) => ({ type: 'Deal' as const, id: d._id })) ?? []),
      ],
    }),
    getDeal: build.query<Deal, string>({
      query: (id) => `/deal/${id}`,
      transformResponse: (r: ApiEnvelope<Deal>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, id) => [{ type: 'Deal', id }],
    }),
    createDeal: build.mutation<Deal, FormData>({
      query: (body) => ({ url: '/deal', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<Deal>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Deal', id: 'LIST' }, 'Overview'],
    }),
    updateDeal: build.mutation<Deal, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/deal/${id}`, method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<Deal>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Deal', id }, { type: 'Deal', id: 'LIST' }, 'Overview'],
    }),
    deleteDeal: build.mutation<unknown, string>({
      query: (id) => ({ url: `/deal/${id}`, method: 'DELETE' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, id) => [{ type: 'Deal', id }, { type: 'Deal', id: 'LIST' }, 'Overview'],
    }),
  }),
});

export const {
  useGetDealsQuery,
  useGetDealQuery,
  useCreateDealMutation,
  useUpdateDealMutation,
  useDeleteDealMutation,
} = dealsApi;
