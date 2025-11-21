import * as React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps extends React.SVGAttributes<HTMLOrSVGElement> {
  className?: string;
}

export const FitTrackLogo = ({ className, ...props }: LogoProps) => {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('text-primary', className)}
      {...props}
    >
      <path
        d="M24 10C26.2091 10 28 8.20914 28 6C28 3.79086 26.2091 2 24 2C21.7909 2 20 3.79086 20 6C20 8.20914 21.7909 10 24 10Z"
        fill="currentColor"
        fillOpacity="0.6"
      />
      <path
        d="M24 46C26.2091 46 28 44.2091 28 42C28 39.7909 26.2091 38 24 38C21.7909 38 20 39.7909 20 42C20 44.2091 21.7909 46 24 46Z"
        fill="currentColor"
        fillOpacity="0.6"
      />
      <rect x="22" y="8" width="4" height="32" rx="2" fill="currentColor" />
      <rect x="10" y="22" width="22" height="4" rx="2" fill="currentColor" />
      <path
        d="M38 28C40.2091 28 42 26.2091 42 24C42 21.7909 40.2091 20 38 20C35.7909 20 34 21.7909 34 24C34 26.2091 35.7909 28 38 28Z"
        fill="currentColor"
      />
      <path
        d="M10 28C12.2091 28 14 26.2091 14 24C14 21.7909 12.2091 20 10 20C7.79086 20 6 21.7909 6 24C6 26.2091 7.79086 28 10 28Z"
        fill="currentColor"
      />
    </svg>
  );
};
