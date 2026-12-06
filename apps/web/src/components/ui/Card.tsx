import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  const isOpaque = className && (className.includes('no-frosted') || className.includes('from-[#'));
  return (
    <div
      className={`${
        isOpaque ? '' : 'frosted-card'
      } rounded-3xl p-5 md:p-6 transition-all ${hover ? 'card-lift' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
