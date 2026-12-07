import { useEffect } from 'react';
import { App } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { createElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { baseApi } from '@/api/baseApi';
import type { AppNotification } from '@/api/types';
import { connectSocket, disconnectSocket } from '@/socket/socket';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { incrementUnread } from '@/store/slices/notificationSlice';
import { notificationTarget } from '@/utils/notificationTarget';

/** Connects to socket.io after login and listens on `get-notification::<adminUserId>`. */
export function useAdminSocket() {
  const token = useAppSelector((s) => s.auth.token);
  const userId = useAppSelector((s) => s.auth.user?._id);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { notification } = App.useApp();

  useEffect(() => {
    if (!token || !userId) return;
    const socket = connectSocket(token);
    const event = `get-notification::${userId}`;

    const handler = (payload: Partial<AppNotification> | undefined) => {
      dispatch(incrementUnread());
      dispatch(baseApi.util.invalidateTags(['Notification', 'Overview']));
      const target = payload ? notificationTarget(payload) : null;
      const key = payload?._id ?? `n-${Date.now()}`;
      notification.open({
        key,
        message: payload?.title ?? 'New notification',
        description: payload?.message,
        icon: createElement(BellOutlined, { style: { color: 'var(--primary)' } }),
        placement: 'topRight',
        duration: 6,
        style: { cursor: target ? 'pointer' : 'default' },
        onClick: () => {
          if (target) {
            navigate(target);
            notification.destroy(key);
          }
        },
      });
    };

    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, [token, userId, dispatch, navigate, notification]);

  // Fully disconnect when the token disappears (logout).
  useEffect(() => {
    if (!token) disconnectSocket();
  }, [token]);
}
