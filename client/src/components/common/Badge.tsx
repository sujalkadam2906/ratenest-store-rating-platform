import React from 'react';

type BadgeTone = 'neutral' | 'teal' | 'amber' | 'blue' | 'red';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  teal: 'bg-[#E8F5F2] text-[#0F766E] border-[#0F766E]/20',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  red: 'bg-red-50 text-red-700 border-red-200',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export function roleBadgeTone(role: string): BadgeTone {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return 'blue';
    case 'STORE_OWNER':
      return 'teal';
    default:
      return 'neutral';
  }
}

export function formatRoleLabel(role: string): string {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return 'System Admin';
    case 'STORE_OWNER':
      return 'Store Owner';
    case 'NORMAL_USER':
      return 'Normal User';
    default:
      return role;
  }
}
