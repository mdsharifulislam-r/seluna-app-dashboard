import { useState } from 'react';
import { App } from 'antd';
import { useUpdateUserStatusMutation } from '@/api/usersApi';
import type { User } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { getErrorMessage } from '@/utils/errors';

export const isSuspended = (u: Pick<User, 'status' | 'is_suspended'>) => u.is_suspended || u.status === 'suspended';

/** Suspend / activate flow with confirmation and optional reason (optimistic update in the API layer). */
export function useUserStatusDialog() {
  const [target, setTarget] = useState<Pick<User, '_id' | 'name' | 'email' | 'status' | 'is_suspended'> | null>(null);
  const [update, { isLoading }] = useUpdateUserStatusMutation();
  const { message } = App.useApp();
  const suspending = target ? !isSuspended(target) : true;

  const confirm = async (reason?: string) => {
    if (!target) return;
    const status = suspending ? 'suspended' : 'active';
    const name = target.name;
    setTarget(null);
    try {
      await update({ id: target._id, status, reason }).unwrap();
      message.success(status === 'suspended' ? `${name} has been suspended` : `${name} is active again`);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const modal = (
    <ConfirmModal
      open={!!target}
      title={suspending ? 'Suspend user' : 'Activate user'}
      itemName={target ? `${target.name} · ${target.email}` : undefined}
      description={
        suspending
          ? 'They will be signed out and can no longer use Seluna until reactivated.'
          : 'They will regain full access to Seluna immediately.'
      }
      confirmText={suspending ? 'Suspend' : 'Activate'}
      danger={suspending}
      withReason={suspending}
      loading={isLoading}
      onConfirm={confirm}
      onCancel={() => setTarget(null)}
    />
  );

  return { open: setTarget, modal };
}
