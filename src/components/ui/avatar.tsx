'use client';

import {
  Avatar as SdkAvatar,
  AvatarImage as SdkAvatarImage,
  AvatarFallback as SdkAvatarFallback,
} from '@ui-sdk/react/avatar';
import type React from 'react';

import { cn } from '~/lib/utils';

export function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof SdkAvatar>): React.ReactElement {
  return (
    <SdkAvatar
      className={cn(
        'relative isolate inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background align-middle text-xs font-medium select-none',
        className,
      )}
      data-slot='avatar'
      {...props}
    />
  );
}

export function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof SdkAvatarImage>): React.ReactElement {
  return (
    <SdkAvatarImage
      className={cn(
        'absolute inset-0 z-10 size-full object-cover not-data-[loading-status=loaded]:invisible',
        className,
      )}
      data-slot='avatar-image'
      {...props}
    />
  );
}

export function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof SdkAvatarFallback>): React.ReactElement {
  return (
    <SdkAvatarFallback
      className={cn(
        'absolute inset-0 flex size-full items-center justify-center rounded-full bg-muted',
        className,
      )}
      data-slot='avatar-fallback'
      {...props}
    />
  );
}
