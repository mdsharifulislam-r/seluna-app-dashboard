import { baseApi, transformError, unwrapData } from './baseApi';
import type { ApiEnvelope, Overview, Statistics } from './types';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOverview: build.query<Overview, void>({
      query: () => '/admin/overview',
      transformResponse: (r: ApiEnvelope<Overview>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: ['Overview'],
    }),
    getStatistics: build.query<Statistics, number>({
      query: (year) => ({ url: '/admin/statistics', params: { year } }),
      transformResponse: (r: ApiEnvelope<Statistics>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, year) => [{ type: 'Overview', id: `stats-${year}` }, 'Overview'],
    }),
  }),
});

export const { useGetOverviewQuery, useGetStatisticsQuery } = dashboardApi;
