import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type {
  ApiEnvelope,
  AppNotification,
  Broadcast,
  BroadcastInput,
  ListParams,
  NotificationList,
  Paginated,
} from './types';
import { decrementUnread, resetUnread, setUnreadCount } from '@/store/slices/notificationSlice';

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // ----- Admin inbox -----
    getNotifications: build.query<NotificationList, Pick<ListParams, 'page' | 'limit'>>({
      query: (params) => ({ url: '/notification', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<{ unreadCount: number; data: AppNotification[] }>) => ({
        unreadCount: r.data?.unreadCount ?? 0,
        data: Array.isArray(r.data?.data) ? r.data.data : [],
        pagination: r.pagination ?? { total: 0, limit: 10, page: 1, totalPage: 1 },
      }),
      transformErrorResponse: transformError,
      providesTags: ['Notification'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUnreadCount(data.unreadCount));
        } catch {
          /* handled by the component */
        }
      },
    }),
    markAllNotificationsRead: build.mutation<unknown, void>({
      query: () => ({ url: '/notification', method: 'PATCH' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        dispatch(resetUnread());
        try {
          await queryFulfilled;
        } catch {
          /* refetch restores real count */
        }
      },
      invalidatesTags: ['Notification'],
    }),
    markNotificationRead: build.mutation<unknown, string>({
      query: (id) => ({ url: `/notification/${id}`, method: 'PATCH' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        dispatch(decrementUnread());
        try {
          await queryFulfilled;
        } catch {
          /* refetch restores real count */
        }
      },
      invalidatesTags: ['Notification'],
    }),

    // ----- Broadcasts to users -----
    sendBroadcast: build.mutation<Broadcast, BroadcastInput>({
      query: (body) => ({ url: '/admin/notifications', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<Broadcast>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Broadcast', id: 'LIST' }],
    }),
    getBroadcasts: build.query<Paginated<Broadcast>, ListParams>({
      query: (params) => ({ url: '/admin/notifications', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<Broadcast[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: [{ type: 'Broadcast', id: 'LIST' }],
    }),
    deleteBroadcast: build.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/notifications/${id}`, method: 'DELETE' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Broadcast', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useSendBroadcastMutation,
  useGetBroadcastsQuery,
  useDeleteBroadcastMutation,
} = notificationsApi;
