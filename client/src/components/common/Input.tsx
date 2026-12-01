import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  rightAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ hasError = false, rightAdornment, className = '', ...rest }, ref) => {
    return (
      <div className="relative">
        <input
          ref={ref}
          className={`w-full h-10 rounded-lg border bg-white px-3.5 text-sm text-[#17202A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
            rightAdornment ? 'pr-10' : ''
          } ${
            hasError
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-[#E5E7EB] focus:border-[#0F766E] focus:ring-[#0F766E]/20'
          } disabled:bg-[#F7F8FA] disabled:text-[#64748B] ${className}`}
          {...rest}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
            {rightAdornment}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
