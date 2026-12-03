import { useMutation } from '@tanstack/react-query';
import { authService } from '@/services/auth-service';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export function useLoginMutation() {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: any) => authService.login(credentials),
    onSuccess: (data) => {
      login(data.accessToken, data.user);
      router.push('/dashboard');
    },
  });
}

export function useSignupMutation() {
  const router = useRouter();
  const { login } = useAuth();

  return useMutation({
    mutationFn: async (data: { name: string; email: string; password: string; role: string }) => {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      // Signup creates both the user and their Free subscription on the backend.
      await authService.signup({ ...data, timezone });
      return authService.login({ email: data.email, password: data.password });
    },
    onSuccess: (loginRes) => {
      login(loginRes.accessToken, loginRes.user);
      router.push('/dashboard');
    },
  });
}
