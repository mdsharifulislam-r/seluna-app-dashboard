import { App } from 'antd';
import { useSetIdentityDecisionMutation } from '@/api/usersApi';
import type { User } from '@/api/types';
import { getErrorMessage } from '@/utils/errors';

/** Confirm + call PATCH /admin/users/:id/identity-verification. */
export function useIdentityDecision() {
  const { modal, message } = App.useApp();
  const [setDecision, { isLoading }] = useSetIdentityDecisionMutation();

  const decide = (user: Pick<User, '_id' | 'name'>, status: 'approved' | 'declined') => {
    const approve = status === 'approved';
    modal.confirm({
      title: approve ? `Verify ${user.name || 'this member'}?` : `Decline ${user.name || 'this member'}?`,
      content: approve
        ? 'Only approve after you have confirmed she is a woman aged 18 or over. She will get full access to Seluna and the verified badge.'
        : 'She will lose access to the app until she passes verification again. She will be notified.',
      okText: approve ? 'Approve' : 'Decline',
      okButtonProps: { danger: !approve },
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await setDecision({ id: user._id, status }).unwrap();
          message.success(approve ? 'Identity approved' : 'Verification declined');
        } catch (err) {
          message.error(getErrorMessage(err));
          throw err;
        }
      },
    });
  };

  return {
    approve: (u: Pick<User, '_id' | 'name'>) => decide(u, 'approved'),
    decline: (u: Pick<User, '_id' | 'name'>) => decide(u, 'declined'),
    isLoading,
  };
}
