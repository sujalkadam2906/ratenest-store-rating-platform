import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError = false, className = '', ...rest }, ref) => {
    return (
      <textarea
        ref={ref}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#17202A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
          hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-[#E5E7EB] focus:border-[#0F766E] focus:ring-[#0F766E]/20'
        } disabled:bg-[#F7F8FA] disabled:text-[#64748B] ${className}`}
        {...rest}
      />
    );
  },
);

Textarea.displayName = 'Textarea';
