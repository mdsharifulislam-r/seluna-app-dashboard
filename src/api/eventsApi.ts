import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { ApiEnvelope, EventItem, EventMember, EventsQuery, ListParams, Paginated } from './types';

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getEvents: build.query<Paginated<EventItem>, EventsQuery>({
      query: (params) => ({ url: '/admin/events', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<EventItem[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Event', id: 'LIST' },
        ...(result?.data.map((e) => ({ type: 'Event' as const, id: e._id })) ?? []),
      ],
    }),
    getEvent: build.query<EventItem, string>({
      query: (id) => `/admin/events/${id}`,
      transformResponse: (r: ApiEnvelope<EventItem>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, id) => [{ type: 'Event', id }],
    }),
    getEventMembers: build.query<Paginated<EventMember>, { id: string } & Pick<ListParams, 'page' | 'limit'>>({
      query: ({ id, ...params }) => ({ url: `/admin/events/${id}/members`, params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<EventMember[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, { id }) => [{ type: 'Event', id: `members-${id}` }],
    }),
    deleteEvent: build.mutation<unknown, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/admin/events/${id}`, method: 'DELETE', body: reason ? { reason } : {} }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Event', id }, { type: 'Event', id: 'LIST' }, 'Overview', 'User'],
    }),
  }),
});

export const { useGetEventsQuery, useGetEventQuery, useGetEventMembersQuery, useDeleteEventMutation } = eventsApi;
