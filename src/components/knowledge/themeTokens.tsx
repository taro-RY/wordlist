import React from 'react';
import {
  Binary,
  Cpu,
  FolderOpen,
  Landmark,
  Languages,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { SubjectAccentKey, SubjectIconName } from '../../types/knowledge';

export interface SubjectAccentTokens {
  text: string;
  iconBg: string;
  bar: string;
  subtleBorderHover: string;
}

export const SUBJECT_ACCENTS: Record<SubjectAccentKey, SubjectAccentTokens> = {
  'slate-blue': {
    text: 'text-[#1E40AF] dark:text-[#60A5FA]',
    iconBg: 'bg-[#1E40AF]/10 dark:bg-[#60A5FA]/15',
    bar: 'bg-[#1E40AF] dark:bg-[#60A5FA]',
    subtleBorderHover: 'hover:border-[#1E40AF]/45 dark:hover:border-[#60A5FA]/45',
  },
  teal: {
    text: 'text-[#0F766E] dark:text-[#2DD4BF]',
    iconBg: 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15',
    bar: 'bg-[#0F766E] dark:bg-[#2DD4BF]',
    subtleBorderHover: 'hover:border-[#0F766E]/45 dark:hover:border-[#2DD4BF]/45',
  },
  indigo: {
    text: 'text-[#4338CA] dark:text-[#818CF8]',
    iconBg: 'bg-[#4338CA]/10 dark:bg-[#818CF8]/15',
    bar: 'bg-[#4338CA] dark:bg-[#818CF8]',
    subtleBorderHover: 'hover:border-[#4338CA]/45 dark:hover:border-[#818CF8]/45',
  },
  crimson: {
    text: 'text-[#B91C1C] dark:text-[#F87171]',
    iconBg: 'bg-[#B91C1C]/10 dark:bg-[#F87171]/15',
    bar: 'bg-[#B91C1C] dark:bg-[#F87171]',
    subtleBorderHover: 'hover:border-[#B91C1C]/45 dark:hover:border-[#F87171]/45',
  },
  amber: {
    text: 'text-[#B45309] dark:text-[#FBBF24]',
    iconBg: 'bg-[#B45309]/10 dark:bg-[#FBBF24]/15',
    bar: 'bg-[#B45309] dark:bg-[#FBBF24]',
    subtleBorderHover: 'hover:border-[#B45309]/45 dark:hover:border-[#FBBF24]/45',
  },
  violet: {
    text: 'text-[#6D28D9] dark:text-[#A78BFA]',
    iconBg: 'bg-[#6D28D9]/10 dark:bg-[#A78BFA]/15',
    bar: 'bg-[#6D28D9] dark:bg-[#A78BFA]',
    subtleBorderHover: 'hover:border-[#6D28D9]/45 dark:hover:border-[#A78BFA]/45',
  },
  slate: {
    text: 'text-[#475569] dark:text-[#94A3B8]',
    iconBg: 'bg-[#475569]/10 dark:bg-[#94A3B8]/15',
    bar: 'bg-[#475569] dark:bg-[#94A3B8]',
    subtleBorderHover: 'hover:border-[#475569]/45 dark:hover:border-[#94A3B8]/45',
  },
};

export const SubjectIcon: React.FC<{
  name: SubjectIconName;
  className?: string;
}> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'sigma':
      return <Sigma className={className} aria-hidden="true" />;
    case 'binary':
      return <Binary className={className} aria-hidden="true" />;
    case 'languages':
      return <Languages className={className} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'folder':
      return <FolderOpen className={className} aria-hidden="true" />;
  }
};
