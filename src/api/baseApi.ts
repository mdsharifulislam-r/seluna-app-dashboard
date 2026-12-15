import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '@/config/env';
import { logout, type AuthState } from '@/store/slices/authSlice';
import { navigateTo } from '@/app/navigation';
import { disconnectSocket } from '@/socket/socket';
import type { ApiEnvelope, ApiError, Paginated } from './types';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as { auth: AuthState }).auth.token;
    // Endpoints may set their own Authorization header (e.g. the raw reset token).
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

/** Endpoints where a 401 means "bad credentials", not "session expired". */
const PUBLIC_ENDPOINTS = new Set(['login', 'forgetPassword', 'verifyEmail', 'resetPassword']);

const baseQueryWithLogout: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401 && !PUBLIC_ENDPOINTS.has(api.endpoint)) {
    const hadToken = Boolean((api.getState() as { auth: AuthState }).auth.token);
    if (hadToken) {
      api.dispatch(logout());
      disconnectSocket();
      // Defer reset so the in-flight query can settle first.
      setTimeout(() => api.dispatch(baseApi.util.resetApiState()), 0);
      navigateTo('/login');
    }
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithLogout,
  tagTypes: [
    'Overview',
    'User',
    'Trip',
    'Event',
    'Deal',
    'Plan',
    'Subscription',
    'Notification',
    'Broadcast',
    'Admin',
    'Profile',
    'Legal',
    'Faq',
  ],
  refetchOnReconnect: true,
  endpoints: () => ({}),
});

// ---------- Shared response transforms ----------

export function unwrapData<T>(response: ApiEnvelope<T>): T {
  return response.data;
}

export function unwrapList<T>(response: ApiEnvelope<T[]>): Paginated<T> {
  const data = Array.isArray(response.data) ? response.data : [];
  return {
    data,
    pagination: response.pagination ?? { total: data.length, limit: data.length, page: 1, totalPage: 1 },
  };
}

export function transformError(response: FetchBaseQueryError): ApiError {
  const body = (response as { data?: unknown }).data as Partial<ApiError> | undefined;
  if (body && typeof body === 'object' && typeof body.message === 'string') {
    return {
      status: response.status,
      message: body.message,
      errorMessages: Array.isArray(body.errorMessages) ? body.errorMessages : [],
    };
  }
  let message = 'Something went wrong. Please try again.';
  if (response.status === 'FETCH_ERROR') message = 'Unable to reach the server. Check your connection.';
  else if (response.status === 'TIMEOUT_ERROR') message = 'The request timed out.';
  else if (response.status === 'PARSING_ERROR') message = 'Unexpected response from the server.';
  return { status: response.status, message, errorMessages: [] };
}

/** Strip empty values so they aren't sent as query params. */
export function cleanParams<T extends object>(params?: T): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!params) return out;
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    out[k] = v as string | number | boolean;
  }
  return out;
}
