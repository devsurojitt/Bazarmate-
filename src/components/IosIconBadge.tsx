import React from 'react';
import { LucideIcon } from 'lucide-react';

export type IosIconColor = 'blue' | 'green' | 'indigo' | 'orange' | 'red' | 'gray';

interface IosIconBadgeProps {
  icon: LucideIcon;
  color: IosIconColor;
  size?: 'sm' | 'md';
  className?: string;
}

const COLOR_MAP: Record<IosIconColor, string> = {
  blue: 'bg-[#007AFF]',
  green: 'bg-[#34C759]',
  indigo: 'bg-[#5856D6]',
  orange: 'bg-[#FF9500]',
  red: 'bg-[#FF3B30]',
  gray: 'bg-[#8E8E93]',
};

export default function IosIconBadge({
  icon: Icon,
  color,
  size = 'sm',
  className = '',
}: IosIconBadgeProps) {
  const dimensions =
    size === 'md'
      ? 'w-9 h-9 rounded-[9px]'
      : 'w-8 h-8 rounded-[8px]';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${dimensions} ${COLOR_MAP[color]} ${className}`}
    >
      <Icon className="w-[18px] h-[18px] text-white" strokeWidth={2} />
    </span>
  );
}
