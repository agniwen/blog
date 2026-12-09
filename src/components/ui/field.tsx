'use client';

import {
  Field as SdkField,
  FieldLabel as SdkFieldLabel,
  FieldDescription as SdkFieldDescription,
  FieldError as SdkFieldError,
} from '@ui-sdk/react/field';
import type React from 'react';

import { cn } from '~/lib/utils';

export function Field({
  className,
  ...props
}: React.ComponentProps<typeof SdkField>): React.ReactElement {
  return (
    <SdkField
      className={cn('flex flex-col items-start gap-2', className)}
      data-slot='field'
      {...props}
    />
  );
}

export function FieldLabel({
  className,
  htmlFor,
  ...props
}: React.ComponentProps<typeof SdkFieldLabel>): React.ReactElement {
  return (
    <SdkFieldLabel
      className={cn(
        'inline-flex items-center gap-2 text-base/4.5 font-medium text-foreground sm:text-sm/4 data-disabled:opacity-64',
        className,
      )}
      render={htmlFor ? <label htmlFor={htmlFor} /> : undefined}
      data-slot='field-label'
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof SdkFieldDescription>): React.ReactElement {
  return (
    <SdkFieldDescription
      className={cn('text-xs text-muted-foreground', className)}
      data-slot='field-description'
      {...props}
    />
  );
}

export function FieldError({
  className,
  ...props
}: React.ComponentProps<typeof SdkFieldError>): React.ReactElement {
  return (
    <SdkFieldError
      className={cn('text-xs text-destructive-foreground', className)}
      data-slot='field-error'
      {...props}
    />
  );
}
