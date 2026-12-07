import { baseApi, cleanParams, transformError, unwrapData, unwrapList } from './baseApi';
import type { AdminAccount, ApiEnvelope, ListParams, Paginated } from './types';

export const adminsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdmins: build.query<Paginated<AdminAccount>, ListParams>({
      query: (params) => ({ url: '/admin/admins', params: cleanParams(params) }),
      transformResponse: (r: ApiEnvelope<AdminAccount[]>) => unwrapList(r),
      transformErrorResponse: transformError,
      providesTags: [{ type: 'Admin', id: 'LIST' }],
    }),
    createAdmin: build.mutation<AdminAccount, { name: string; email: string; password: string; contact?: string }>({
      query: (body) => ({ url: '/admin/admins', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<AdminAccount>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Admin', id: 'LIST' }],
    }),
    deleteAdmin: build.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/admins/${id}`, method: 'DELETE' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Admin', id: 'LIST' }],
    }),
  }),
});

export const { useGetAdminsQuery, useCreateAdminMutation, useDeleteAdminMutation } = adminsApi;
