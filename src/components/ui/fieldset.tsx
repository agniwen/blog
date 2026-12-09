'use client';

import { FieldSet as SdkFieldset, FieldLegend as SdkFieldsetLegend } from '@ui-sdk/react/field';
import type React from 'react';

import { cn } from '~/lib/utils';

export function Fieldset({
  className,
  ...props
}: React.ComponentProps<typeof SdkFieldset>): React.ReactElement {
  return <SdkFieldset className={className} data-slot='fieldset' {...props} />;
}
export function FieldsetLegend({
  className,
  ...props
}: React.ComponentProps<typeof SdkFieldsetLegend>): React.ReactElement {
  return (
    <SdkFieldsetLegend
      className={cn('font-medium text-foreground', className)}
      data-slot='fieldset-legend'
      {...props}
    />
  );
}
