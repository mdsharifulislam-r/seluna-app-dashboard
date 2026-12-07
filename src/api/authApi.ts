import { baseApi, transformError, unwrapData } from './baseApi';
import type { AdminProfile, ApiEnvelope, LoginResponse } from './types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<LoginResponse>) => unwrapData(r),
      transformErrorResponse: transformError,
    }),
    forgetPassword: build.mutation<unknown, { email: string }>({
      query: (body) => ({ url: '/auth/forget-password', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
    }),
    verifyEmail: build.mutation<string, { email: string; oneTimeCode: number }>({
      query: (body) => ({ url: '/auth/verify-email', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<string>) => unwrapData(r),
      transformErrorResponse: transformError,
    }),
    resetPassword: build.mutation<unknown, { token: string; newPassword: string; confirmPassword: string }>({
      query: ({ token, ...body }) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
        // Raw reset token, intentionally without "Bearer".
        headers: { Authorization: token },
      }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
    }),
    getProfile: build.query<AdminProfile, void>({
      query: () => '/admin/profile',
      transformResponse: (r: ApiEnvelope<AdminProfile>) => unwrapData(r),
      transformErrorResponse: transformError,
      providesTags: ['Profile'],
    }),
    updateProfile: build.mutation<AdminProfile, FormData>({
      query: (body) => ({ url: '/admin/profile', method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<AdminProfile>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: ['Profile'],
    }),
    changePassword: build.mutation<unknown, { currentPassword: string; newPassword: string; confirmPassword: string }>({
      query: (body) => ({ url: '/admin/change-password', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
    }),
  }),
});

export const {
  useLoginMutation,
  useForgetPasswordMutation,
  useVerifyEmailMutation,
  useResetPasswordMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
} = authApi;
