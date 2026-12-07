import { baseApi, transformError, unwrapData } from './baseApi';
import type { ApiEnvelope, LegalType } from './types';

export const legalApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLegal: build.query<string, LegalType>({
      query: (type) => ({ url: '/disclaimer', params: { type } }),
      transformResponse: (r: ApiEnvelope<string | { content?: string } | null>) => {
        const d = r.data;
        if (typeof d === 'string') return d;
        if (d && typeof d === 'object' && typeof d.content === 'string') return d.content;
        return '';
      },
      transformErrorResponse: transformError,
      providesTags: (_r, _e, type) => [{ type: 'Legal', id: type }],
    }),
    saveLegal: build.mutation<unknown, { type: LegalType; content: string }>({
      query: (body) => ({ url: '/disclaimer', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { type }) => [{ type: 'Legal', id: type }],
    }),
  }),
});

export const { useGetLegalQuery, useSaveLegalMutation } = legalApi;
