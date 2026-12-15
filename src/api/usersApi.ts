import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { ApiEnvelope, IdentityStatus, Paginated, User, UserDetails, UsersQuery } from './types';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUsers: build.query<Paginated<User>, UsersQuery>({
      query: (params) => ({ url: '/admin/users', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<User[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'User', id: 'LIST' },
        ...(result?.data.map((u) => ({ type: 'User' as const, id: u._id })) ?? []),
      ],
    }),
    getUserDetails: build.query<UserDetails, string>({
      query: (id) => `/admin/users/${id}`,
      transformResponse: (r: ApiEnvelope<UserDetails>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: (_r, _e, id) => [{ type: 'User', id }],
    }),
    updateUserStatus: build.mutation<User, { id: string; status: 'active' | 'suspended'; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/users/${id}/status`, method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<User>) => unwrapData(r),
      transformErrorResponse: transformError,
      // Optimistic update across every cached users list + the details entry.
      async onQueryStarted({ id, status }, { dispatch, queryFulfilled, getState }) {
        const patches: { undo: () => void }[] = [];
        const isSuspended = status === 'suspended';
        for (const { endpointName, originalArgs } of usersApi.util.selectInvalidatedBy(getState(), [
          { type: 'User', id },
        ])) {
          if (endpointName === 'getUsers') {
            patches.push(
              dispatch(
                usersApi.util.updateQueryData('getUsers', originalArgs as UsersQuery, (draft) => {
                  const u = draft.data.find((x) => x._id === id);
                  if (u) {
                    u.status = status;
                    u.is_suspended = isSuspended;
                  }
                }),
              ),
            );
          }
          if (endpointName === 'getUserDetails') {
            patches.push(
              dispatch(
                usersApi.util.updateQueryData('getUserDetails', originalArgs as string, (draft) => {
                  draft.user.status = status;
                  draft.user.is_suspended = isSuspended;
                }),
              ),
            );
          }
        }
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: (_r, _e, { id }) => [{ type: 'User', id }, { type: 'User', id: 'LIST' }, 'Overview'],
    }),
    // Manual review of identity verification (women-only, 18+)
    setIdentityDecision: build.mutation<IdentityStatus, { id: string; status: 'approved' | 'declined' }>({
      query: ({ id, status }) => ({
        url: `/admin/users/${id}/identity-verification`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (r: ApiEnvelope<IdentityStatus>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'User', id }, { type: 'User', id: 'LIST' }, 'Overview'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useLazyGetUsersQuery,
  useGetUserDetailsQuery,
  useUpdateUserStatusMutation,
  useSetIdentityDecisionMutation,
} = usersApi;
