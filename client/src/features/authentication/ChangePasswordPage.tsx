import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { FormField } from '../../components/forms/FormField.tsx';
import { changePasswordFormSchema } from '../../lib/validation.ts';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useToast } from '../../components/common/Toast.tsx';

type ChangePasswordValues = z.infer<typeof changePasswordFormSchema>;

export const ChangePasswordPage: React.FC = () => {
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordFormSchema),
    mode: 'onChange',
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    setServerError(null);
    try {
      await apiRequest('/api/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      reset();
      showToast('Password updated successfully');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
      } else {
        setServerError('Failed to update password');
      }
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="Account"
        title="Change Password"
        description="Update your account password. You must verify your current password first."
      />

      <div className="max-w-lg rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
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
            label="Current Password"
            htmlFor="current-password"
            error={errors.currentPassword?.message}
            required
          >
            <Input
              id="current-password"
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              hasError={Boolean(errors.currentPassword)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="rounded p-1 text-[#64748B] hover:text-[#17202A] cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register('currentPassword')}
            />
          </FormField>

          <FormField
            label="New Password"
            htmlFor="new-password"
            error={errors.newPassword?.message}
            hint="8–16 characters, including at least 1 uppercase letter and 1 special character."
            required
          >
            <Input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              hasError={Boolean(errors.newPassword)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="rounded p-1 text-[#64748B] hover:text-[#17202A] cursor-pointer"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register('newPassword')}
            />
          </FormField>

          <FormField
            label="Confirm New Password"
            htmlFor="confirm-new-password"
            error={errors.confirmNewPassword?.message}
            required
          >
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              hasError={Boolean(errors.confirmNewPassword)}
              {...register('confirmNewPassword')}
            />
          </FormField>

          <div className="pt-2">
            <Button type="submit" loading={isSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
