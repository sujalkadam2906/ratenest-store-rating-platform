import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ hasError = false, className = '', children, ...rest }, ref) => {
    return (
      <select
        ref={ref}
        className={`w-full h-10 rounded-lg border bg-white px-3 text-sm text-[#17202A] transition-colors focus:outline-none focus:ring-2 ${
          hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-[#E5E7EB] focus:border-[#0F766E] focus:ring-[#0F766E]/20'
        } disabled:bg-[#F7F8FA] disabled:text-[#64748B] ${className}`}
        {...rest}
      >
        {children}
      </select>
    );
  },
);

Select.displayName = 'Select';
