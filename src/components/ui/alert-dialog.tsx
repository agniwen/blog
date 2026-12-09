'use client';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription as SdkAlertDialogDescription,
  AlertDialogTitle as SdkAlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import type React from 'react';

import { cn } from '~/lib/utils';

export { AlertDialog, AlertDialogClose };

export function AlertDialogPopup({
  className,
  bottomStickOnMobile = true,
  initialFocus = '[data-slot="alert-dialog-close"]',
  ...props
}: React.ComponentProps<typeof AlertDialogContent> & {
  bottomStickOnMobile?: boolean;
}): React.ReactElement {
  return (
    <>
      <AlertDialogBackdrop className='fixed inset-0 bg-black/32 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none' />
      <AlertDialogContent
        initialFocus={initialFocus}
        className={cn(
          'fixed inset-auto start-1/2 top-[calc(25%+0.5rem)] m-0 flex max-h-[calc(100dvh-2rem)] min-h-0 w-[calc(100%-2rem)] max-w-lg min-w-0 origin-center -translate-x-1/2 -translate-y-1/4 flex-col overflow-auto rounded-2xl border bg-popover text-popover-foreground opacity-[calc(1-var(--dialog-stack,0))] shadow-lg/5 transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 sm:scale-[calc(1-0.1*var(--dialog-stack,0))] sm:data-ending-style:scale-98 sm:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]',
          bottomStickOnMobile &&
            'motion-reduce:transition-none max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-h-[calc(100dvh-3rem)] max-sm:w-full max-sm:max-w-none max-sm:origin-bottom max-sm:translate-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 max-sm:before:hidden max-sm:before:rounded-none max-sm:data-ending-style:translate-y-4 max-sm:data-starting-style:translate-y-4',
          className,
        )}
        {...props}
      />
    </>
  );
}

export function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('flex flex-col gap-2 p-6 text-center max-sm:pb-4 sm:text-left', className)}
      data-slot='alert-dialog-header'
      {...props}
    />
  );
}

export function AlertDialogFooter({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'default' | 'bare';
}): React.ReactElement {
  return (
    <div
      className={cn(
        'flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-2xl)-1px)]',
        variant === 'default' && 'border-t bg-muted/72 py-4',
        variant === 'bare' && 'pb-6',
        className,
      )}
      data-slot='alert-dialog-footer'
      {...props}
    />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof SdkAlertDialogTitle>): React.ReactElement {
  return (
    <SdkAlertDialogTitle
      className={cn('font-heading text-xl leading-none font-medium', className)}
      data-slot='alert-dialog-title'
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof SdkAlertDialogDescription>): React.ReactElement {
  return (
    <SdkAlertDialogDescription
      className={cn('text-sm text-muted-foreground', className)}
      data-slot='alert-dialog-description'
      {...props}
    />
  );
}
