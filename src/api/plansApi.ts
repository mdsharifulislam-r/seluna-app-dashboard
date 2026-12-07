import { baseApi, transformError, unwrapData } from './baseApi';
import type { ApiEnvelope, Plan, PlanInput } from './types';

export const plansApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPlans: build.query<Plan[], void>({
      query: () => '/plan',
      transformResponse: (r: ApiEnvelope<Plan[]>) => (Array.isArray(r.data) ? r.data : []),
      transformErrorResponse: transformError,
      providesTags: (result) => [
        { type: 'Plan', id: 'LIST' },
        ...(result?.map((p) => ({ type: 'Plan' as const, id: p._id })) ?? []),
      ],
    }),
    createPlan: build.mutation<Plan, PlanInput>({
      query: (body) => ({ url: '/plan', method: 'POST', body }),
      transformResponse: (r: ApiEnvelope<Plan>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: [{ type: 'Plan', id: 'LIST' }, 'Overview'],
    }),
    updatePlan: build.mutation<Plan, { id: string } & Partial<PlanInput> & { status?: 'active' | 'inactive' }>({
      query: ({ id, ...body }) => ({ url: `/plan/${id}`, method: 'PATCH', body }),
      transformResponse: (r: ApiEnvelope<Plan>) => unwrapData(r),
      transformErrorResponse: transformError,
      // Optimistic status toggle.
      async onQueryStarted({ id, status }, { dispatch, queryFulfilled }) {
        if (!status) return;
        const patch = dispatch(
          plansApi.util.updateQueryData('getPlans', undefined, (draft) => {
            const p = draft.find((x) => x._id === id);
            if (p) p.status = status;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Plan', id }, { type: 'Plan', id: 'LIST' }, 'Overview'],
    }),
    deletePlan: build.mutation<unknown, string>({
      query: (id) => ({ url: `/plan/${id}`, method: 'DELETE' }),
      transformResponse: (r: ApiEnvelope<unknown>) => unwrapData(r),
      transformErrorResponse: transformError,
      invalidatesTags: (_r, _e, id) => [{ type: 'Plan', id }, { type: 'Plan', id: 'LIST' }, 'Overview'],
    }),
  }),
});

export const { useGetPlansQuery, useCreatePlanMutation, useUpdatePlanMutation, useDeletePlanMutation } = plansApi;
