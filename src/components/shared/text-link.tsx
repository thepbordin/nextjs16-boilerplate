import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/libs/utils';

interface TextLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: 'default' | 'underlined';
}

export default function TextLink({
  className,
  variant = 'default',
  ...props
}: TextLinkProps) {
  return (
    <Link
      className={cn(
        'font-medium text-primary transition-colors hover:text-primary/80',
        variant === 'underlined' && 'underline underline-offset-4',
        className,
      )}
      {...props}
    />
  );
}
