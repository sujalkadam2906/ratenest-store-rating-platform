import React from 'react';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  charCount?: {
    current: number;
    min?: number;
    max: number;
  };
  required?: boolean;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  error,
  hint,
  charCount,
  required = false,
  children,
}) => {
  const isOutOfRange =
    charCount !== undefined &&
    ((charCount.min !== undefined && charCount.current > 0 && charCount.current < charCount.min) ||
      charCount.current > charCount.max);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-[#17202A]"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        {charCount !== undefined && (
          <span
            className={`text-xs tabular-nums ${
              isOutOfRange ? 'text-amber-600 font-medium' : 'text-[#64748B]'
            }`}
          >
            {charCount.current}/{charCount.max}
            {charCount.min ? ` (min ${charCount.min})` : ''}
          </span>
        )}
      </div>

      {children}

      {/* Reserve stable height so forms do not jump when errors appear */}
      <div className="min-h-[18px]">
        {error ? (
          <p className="text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[#64748B]">{hint}</p>
        ) : null}
      </div>
    </div>
  );
};
