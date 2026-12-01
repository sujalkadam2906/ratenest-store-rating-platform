import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { Textarea } from '../../components/common/Textarea.tsx';
import { FormField } from '../../components/forms/FormField.tsx';
import { createStoreFormSchema } from '../../lib/validation.ts';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useToast } from '../../components/common/Toast.tsx';

type CreateStoreValues = z.infer<typeof createStoreFormSchema>;

export const AdminNewStorePage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateStoreValues>({
    resolver: zodResolver(createStoreFormSchema),
    mode: 'onChange',
    defaultValues: { name: '', email: '', address: '' },
  });

  const nameValue = watch('name') ?? '';
  const addressValue = watch('address') ?? '';

  const onSubmit = async (values: CreateStoreValues) => {
    setServerError(null);
    try {
      const res = await apiRequest<{ store: { id: string } }>('/api/admin/stores', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      showToast('Store created successfully');
      navigate(`/admin/stores/${res.store.id}`);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
      } else {
        setServerError('Failed to create store');
      }
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="Administration / Stores / New"
        title="Add New Store"
        description="Register a new store on RateNest. You can assign a Store Owner afterward."
        actions={
          <Link to="/admin/stores">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Stores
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
            label="Store Name"
            htmlFor="store-name"
            error={errors.name?.message}
            charCount={{ current: nameValue.trim().length, min: 20, max: 60 }}
            required
          >
            <Input
              id="store-name"
              placeholder="Enter store name (20 to 60 characters)"
              hasError={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField
            label="Store Email"
            htmlFor="store-email"
            error={errors.email?.message}
            required
          >
            <Input
              id="store-email"
              type="email"
              placeholder="contact@store.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Address"
            htmlFor="store-address"
            error={errors.address?.message}
            charCount={{ current: addressValue.trim().length, max: 400 }}
            required
          >
            <Textarea
              id="store-address"
              rows={3}
              placeholder="Enter store address"
              hasError={Boolean(errors.address)}
              {...register('address')}
            />
          </FormField>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" loading={isSubmitting}>
              Create Store
            </Button>
            <Link to="/admin/stores">
              <Button variant="secondary">Cancel</Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
