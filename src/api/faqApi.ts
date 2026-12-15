import { baseApi, transformError, unwrapData } from './baseApi';
import type { ApiEnvelope, Faq, FaqInput, FaqList } from './types';

type FaqEnvelope = ApiEnvelope<Faq[]> & {
  meta?: { support?: { email?: string | null; responseTime?: string | null } };
};

export const faqApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Public: active FAQs (ordered) + support contact info. No token needed. */
    getFaqs: build.query<FaqList, void>({
      query: () => '/faq',
      transformResponse: (r: FaqEnvelope): FaqList => ({
        data: Array.isArray(r.data) ? r.data : [],
        support: {
          email: r.meta?.support?.email ?? null,
          responseTime: r.meta?.support?.responseTime ?? null,
        },
      }),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Faq', id: 'LIST' },
        ...(result?.data.map((f) => ({ type: 'Faq' as const, id: f._id })) ?? []),
      ],
    }),
    createFaq: build.mutation<Faq, FaqInput>({
      query: (body) => ({ url: '/faq', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<Faq>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Faq', id: 'LIST' }],
    }),
    updateFaq: build.mutation<Faq, { id: string } & Partial<FaqInput>>({
      query: ({ id, ...body }) => ({ url: `/faq/${id}`, method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<Faq>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Faq', id }, { type: 'Faq', id: 'LIST' }],
    }),
    deleteFaq: build.mutation<unknown, string>({
      query: (id) => ({ url: `/faq/${id}`, method: 'DELETE' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Faq', id: 'LIST' }],
    }),
  }),
});

export const { useGetFaqsQuery, useCreateFaqMutation, useUpdateFaqMutation, useDeleteFaqMutation } = faqApi;
