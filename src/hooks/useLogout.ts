import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { baseApi } from '@/api/baseApi';
import { disconnectSocket } from '@/socket/socket';
import { useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';

export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  return useCallback(() => {
    disconnectSocket();
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);
}
