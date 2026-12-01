import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { RateNestLogo } from '../../components/branding/RateNestLogo.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { FormField } from '../../components/forms/FormField.tsx';
import { loginFormSchema } from '../../lib/validation.ts';
import { ApiRequestError } from '../../lib/api.ts';
import { getRoleHomePath, useAuth } from './AuthContext.tsx';
import { useToast } from '../../components/common/Toast.tsx';

type LoginFormValues = z.infer<typeof loginFormSchema>;

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: 'onTouched',
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const user = await login(values.email, values.password);
      showToast(`Welcome back, ${user.name}`);
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to sign in right now. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center px-4 py-12 sm:px-6 page-transition">
      <div className="mx-auto w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg">
            <RateNestLogo size="lg" />
          </Link>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#17202A]">
            Sign in to RateNest
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Enter your email and password to access your account.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-xs">
          {serverError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              label="Email Address"
              htmlFor="login-email"
              error={errors.email?.message}
              required
            >
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="login-password"
              error={errors.password?.message}
              required
            >
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={Boolean(errors.password)}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="rounded p-1 text-[#64748B] hover:text-[#17202A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('password')}
              />
            </FormField>

            <Button
              type="submit"
              loading={isSubmitting}
              className="w-full mt-2"
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            New to RateNest?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#0F766E] hover:text-[#0D645D]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
