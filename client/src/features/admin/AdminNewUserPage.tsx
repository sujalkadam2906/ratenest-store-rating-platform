import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { Select } from '../../components/common/Select.tsx';
import { Textarea } from '../../components/common/Textarea.tsx';
import { FormField } from '../../components/forms/FormField.tsx';
import { createUserFormSchema } from '../../lib/validation.ts';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useToast } from '../../components/common/Toast.tsx';
import type { AdminStoreItem, PaginatedResponse } from '../../types/api.ts';

type CreateUserValues = z.infer<typeof createUserFormSchema>;

export const AdminNewUserPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      address: '',
      role: 'NORMAL_USER',
      storeId: '',
    },
  });

  const selectedRole = watch('role');
  const nameValue = watch('name') ?? '';
  const addressValue = watch('address') ?? '';

  const { data: unassignedStores, isLoading: storesLoading } = useQuery({
    queryKey: ['admin', 'stores', 'unassigned'],
    queryFn: () =>
      apiRequest<PaginatedResponse<AdminStoreItem>>(
        '/api/admin/stores?unassigned=true&limit=100',
      ),
    enabled: selectedRole === 'STORE_OWNER',
  });

  const onSubmit = async (values: CreateUserValues) => {
    setServerError(null);
    try {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        address: values.address,
        role: values.role,
        ...(values.role === 'STORE_OWNER' ? { storeId: values.storeId } : {}),
      };
      const res = await apiRequest<{ user: { id: string } }>('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      showToast('User created successfully');
      navigate(`/admin/users/${res.user.id}`);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
      } else {
        setServerError('Failed to create user');
      }
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="Administration / Users / New"
        title="Add New User"
        description="Create a Normal User, System Administrator, or Store Owner account."
        actions={
          <Link to="/admin/users">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Users
            </Button>
          </Link>
        }
      />

      <div className="max-w-xl rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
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
            htmlFor="user-name"
            error={errors.name?.message}
            charCount={{ current: nameValue.trim().length, min: 20, max: 60 }}
            required
          >
            <Input
              id="user-name"
              placeholder="Enter full name (20 to 60 characters)"
              hasError={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField
            label="Email Address"
            htmlFor="user-email"
            error={errors.email?.message}
            required
          >
            <Input
              id="user-email"
              type="email"
              placeholder="user@example.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="user-password"
            error={errors.password?.message}
            hint="8–16 characters, including at least 1 uppercase letter and 1 special character."
            required
          >
            <Input
              id="user-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              hasError={Boolean(errors.password)}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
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
            label="Address"
            htmlFor="user-address"
            error={errors.address?.message}
            charCount={{ current: addressValue.trim().length, max: 400 }}
            required
          >
            <Textarea
              id="user-address"
              rows={3}
              placeholder="Enter user address"
              hasError={Boolean(errors.address)}
              {...register('address')}
            />
          </FormField>

          <FormField
            label="Role"
            htmlFor="user-role"
            error={errors.role?.message}
            required
          >
            <Select id="user-role" hasError={Boolean(errors.role)} {...register('role')}>
              <option value="NORMAL_USER">Normal User</option>
              <option value="SYSTEM_ADMIN">System Administrator</option>
              <option value="STORE_OWNER">Store Owner</option>
            </Select>
          </FormField>

          {selectedRole === 'STORE_OWNER' && (
            <FormField
              label="Assigned Store"
              htmlFor="user-store"
              error={errors.storeId?.message}
              hint="Only stores without an existing owner are listed."
              required
            >
              <Select
                id="user-store"
                hasError={Boolean(errors.storeId)}
                disabled={storesLoading}
                {...register('storeId')}
              >
                <option value="">
                  {storesLoading ? 'Loading unassigned stores...' : 'Select an unassigned store'}
                </option>
                {unassignedStores?.items.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name} ({store.email})
                  </option>
                ))}
              </Select>
              {!storesLoading && unassignedStores?.items.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-700">
                  No unassigned stores available.{' '}
                  <Link to="/admin/stores/new" className="font-semibold underline">
                    Create a store first
                  </Link>
                  .
                </p>
              )}
            </FormField>
          )}

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" loading={isSubmitting}>
              Create User
            </Button>
            <Link to="/admin/users">
              <Button variant="secondary">Cancel</Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
