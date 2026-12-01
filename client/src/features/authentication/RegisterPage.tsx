import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { RateNestLogo } from '../../components/branding/RateNestLogo.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { Textarea } from '../../components/common/Textarea.tsx';
import { FormField } from '../../components/forms/FormField.tsx';
import { registerFormSchema } from '../../lib/validation.ts';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useToast } from '../../components/common/Toast.tsx';

type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      address: '',
      password: '',
      confirmPassword: '',
    },
  });

  const nameValue = watch('name') ?? '';
  const addressValue = watch('address') ?? '';

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          address: values.address,
          password: values.password,
        }),
      });
      showToast('Account created successfully. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
      } else {
        setServerError('Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center px-4 py-12 sm:px-6 page-transition">
      <div className="mx-auto w-full max-w-lg">
        <div className="flex flex-col items-center text-center">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg">
            <RateNestLogo size="lg" />
          </Link>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#17202A]">
            Create your RateNest account
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Join to discover registered stores and share your ratings.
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
              label="Full Name"
              htmlFor="register-name"
              error={errors.name?.message}
              charCount={{ current: nameValue.trim().length, min: 20, max: 60 }}
              required
            >
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Enter full name (20 to 60 characters)"
                hasError={Boolean(errors.name)}
                {...register('name')}
              />
            </FormField>

            <FormField
              label="Email Address"
              htmlFor="register-email"
              error={errors.email?.message}
              required
            >
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
            </FormField>

            <FormField
              label="Address"
              htmlFor="register-address"
              error={errors.address?.message}
              charCount={{ current: addressValue.trim().length, max: 400 }}
              required
            >
              <Textarea
                id="register-address"
                rows={3}
                placeholder="Enter your street address"
                hasError={Boolean(errors.address)}
                {...register('address')}
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="register-password"
              error={errors.password?.message}
              hint="8–16 characters, including at least 1 uppercase letter and 1 special character."
              required
            >
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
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

            <FormField
              label="Confirm Password"
              htmlFor="register-confirm-password"
              error={errors.confirmPassword?.message}
              required
            >
              <Input
                id="register-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                hasError={Boolean(errors.confirmPassword)}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="rounded p-1 text-[#64748B] hover:text-[#17202A] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('confirmPassword')}
              />
            </FormField>

            <Button
              type="submit"
              loading={isSubmitting}
              className="w-full mt-2"
              size="lg"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#0F766E] hover:text-[#0D645D]"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
