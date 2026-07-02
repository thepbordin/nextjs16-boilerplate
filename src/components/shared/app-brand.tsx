import Image from 'next/image';
import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import { siteConfig } from '@/features/site/config';
import { cn } from '@/libs/utils';

interface AppBrandProps extends ComponentPropsWithoutRef<typeof Link> {
  showName?: boolean;
  isRtl?: boolean;
  size?: number;
  logoClassName?: string;
  nameClassName?: string;
}

export function AppBrand({
  href,
  showName = true,
  isRtl = false,
  size = 28,
  className,
  logoClassName,
  nameClassName,
  ...props
}: AppBrandProps) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-w-0 items-center gap-2 rounded-md text-foreground transition-opacity hover:opacity-80',
        isRtl && 'flex-row-reverse',
        className,
      )}
      {...props}
    >
      <Image
        src={siteConfig.images.logo}
        alt=""
        width={size}
        height={size}
        className={cn('shrink-0 object-contain', logoClassName)}
      />
      {showName ? (
        <span className={cn('truncate font-semibold', nameClassName)}>
          {siteConfig.appName}
        </span>
      ) : null}
    </Link>
  );
}
