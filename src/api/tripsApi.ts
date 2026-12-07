import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { ApiEnvelope, Paginated, Trip, TripsQuery } from './types';

export const tripsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTrips: build.query<Paginated<Trip>, TripsQuery>({
      query: (params) => ({ url: '/admin/trips', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<Trip[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Trip', id: 'LIST' },
        ...(result?.data.map((t) => ({ type: 'Trip' as const, id: t._id })) ?? []),
      ],
    }),
    getTrip: build.query<Trip, string>({
      query: (id) => `/admin/trips/${id}`,
      transformResponse: (r: ApiEnvelope<Trip>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, id) => [{ type: 'Trip', id }],
    }),
    deleteTrip: build.mutation<unknown, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/admin/trips/${id}`, method: 'DELETE', body: reason ? { reason } : {} }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Trip', id }, { type: 'Trip', id: 'LIST' }, 'Overview', 'User'],
    }),
  }),
});

export const { useGetTripsQuery, useGetTripQuery, useDeleteTripMutation } = tripsApi;
