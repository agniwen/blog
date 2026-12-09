'use client';

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader,
} from '@tabler/icons-react';
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from '@ui-sdk/react/toast';
import type React from 'react';

import { buttonVariants } from '~/components/ui/button';
import { cn } from '~/lib/utils';

const TOAST_ICONS = {
  default: null,
  error: IconAlertCircle,
  info: IconInfoCircle,
  loading: IconLoader,
  success: IconCircleCheck,
  warning: IconAlertTriangle,
};

const toaster = createToaster<React.ReactNode>();
export const toastManager = { add: toaster };

export function ToastProvider(): React.ReactElement {
  return (
    <ToastRegion
      toaster={toaster}
      side='top'
      align='center'
      className='pointer-events-none fixed top-4 z-60 h-(--toast-front-height) w-[calc(100%-2rem)] max-w-90 outline-none data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.75rem)] sm:top-8'
    >
      {({ type, action }) => {
        const Icon = TOAST_ICONS[type];
        return (
          <Toast
            className={cn(
              'pointer-events-auto absolute inset-x-0 top-0 z-[calc(9999-var(--toast-index))] h-(--toast-height) scale-[calc(1-var(--toast-index)*0.05)] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg/5 transition-[translate,scale,opacity,height] duration-400 select-none not-dark:bg-clip-padding',
              'before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]',
              'translate-[var(--toast-swipe-x,0px)_calc(var(--stack-y)+var(--toast-swipe-y,0px))] [--stack-y:calc(var(--toast-index)*0.75rem)] not-data-front:not-data-expanded:h-(--toast-front-height) data-expanded:scale-100 data-expanded:[--stack-y:calc(var(--toast-offset)+var(--toast-index)*0.75rem)]',
              'data-ending-style:opacity-0 data-ending-style:not-data-swipe-direction:[--stack-y:-100%] data-starting-style:opacity-0 data-starting-style:data-front:[--stack-y:-100%] data-swiping:transition-none motion-reduce:transition-opacity',
            )}
          >
            <div className='flex items-start justify-between gap-1.5 px-3.5 py-3 text-sm'>
              <div className='flex gap-2'>
                {Icon && (
                  <Icon
                    aria-hidden
                    className='h-lh w-4 shrink-0 in-data-[type=error]:text-destructive in-data-[type=info]:text-info in-data-[type=loading]:animate-spin in-data-[type=loading]:opacity-80 in-data-[type=success]:text-success in-data-[type=warning]:text-warning'
                  />
                )}
                <div className='flex flex-col gap-0.5'>
                  <ToastTitle className='font-medium' />
                  <ToastDescription className='text-muted-foreground' />
                </div>
              </div>
              {action && <ToastAction className={buttonVariants({ size: 'xs' })} />}
            </div>
          </Toast>
        );
      }}
    </ToastRegion>
  );
}
