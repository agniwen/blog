'use client';

import { IconChevronDown, IconChevronUp, IconSelector } from '@tabler/icons-react';
import {
  Select as SdkSelect,
  SelectContent,
  SelectItem as SdkSelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger as SdkSelectTrigger,
  SelectValue as SdkSelectValue,
  type SelectProps,
} from '@ui-sdk/react/select';
import { cva, type VariantProps } from 'class-variance-authority';
import { createContext, useContext, useState } from 'react';
import type * as React from 'react';

import { cn } from '~/lib/utils';

const SelectTouchOpen = createContext(false);

export function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectProps<T, Multiple>,
): React.ReactElement {
  const [touchOpen, setTouchOpen] = useState(false);

  return (
    <SelectTouchOpen.Provider value={touchOpen}>
      <SdkSelect<T, Multiple>
        {...props}
        modal={props.modal ?? true}
        onOpenChange={(open, details) => {
          const event = details.event;
          if (open) {
            setTouchOpen(
              event?.type.startsWith('touch') ||
                (event != null && 'pointerType' in event && event.pointerType === 'touch'),
            );
          }
          props.onOpenChange?.(open, details);
        }}
      />
    </SelectTouchOpen.Provider>
  );
}

const selectTriggerVariants = cva(
  "relative inline-flex min-h-9 w-full min-w-36 items-center justify-between gap-2 rounded-lg border border-input bg-background px-[calc(--spacing(3)-1px)] text-left text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow outline-none select-none not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:border-ring/40 focus-visible:ring-1 aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/16 sm:min-h-8 sm:text-sm dark:bg-input/32 dark:not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] dark:aria-invalid:ring-destructive/24 pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 data-disabled:pointer-events-none data-disabled:opacity-64 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [[data-disabled],:focus-visible,[aria-invalid],[data-pressed]]:shadow-none",
  {
    defaultVariants: {
      size: 'default',
    },
    variants: {
      size: {
        default: '',
        lg: 'min-h-10 sm:min-h-9',
        sm: 'min-h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:min-h-7',
      },
    },
  },
);

export const selectTriggerIconClassName = '-me-1 size-4.5 opacity-80 sm:size-4';

export function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: Omit<React.ComponentProps<typeof SdkSelectTrigger>, 'children'> & {
  children?: React.ReactNode;
} & VariantProps<typeof selectTriggerVariants>): React.ReactElement {
  return (
    <SdkSelectTrigger className={cn(selectTriggerVariants({ size }), className)} {...props}>
      {children}
      <IconSelector aria-hidden className={selectTriggerIconClassName} />
    </SdkSelectTrigger>
  );
}

export function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SdkSelectValue>): React.ReactElement {
  return (
    <SdkSelectValue
      className={cn('flex-1 truncate data-placeholder:text-muted-foreground', className)}
      {...props}
    />
  );
}

export function SelectPopup({
  className,
  children,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  alignItemWithTrigger = true,
  alignOffset,
  collisionPadding = 6,
  ...props
}: React.ComponentProps<typeof SelectContent>): React.ReactElement {
  const touchOpen = useContext(SelectTouchOpen);
  const alignSelectedItem = alignItemWithTrigger && !touchOpen;

  return (
    <SelectContent
      align={align}
      alignItemWithTrigger={alignSelectedItem}
      // Shift the check column outside the trigger so the labels line up.
      alignOffset={alignOffset ?? (alignSelectedItem ? -25 : 0)}
      collisionPadding={collisionPadding}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        'relative z-50 min-w-(--anchor-width) origin-(--transform-origin) rounded-lg border bg-popover text-foreground shadow-lg/5 outline-none select-none [--list-height:var(--available-height)] not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]',
        alignSelectedItem &&
          'min-w-[min(var(--available-width),calc(var(--anchor-width)+1.75rem))]',
      )}
      {...props}
    >
      <SelectScrollUpArrow className='absolute inset-x-0 top-0 z-10 h-6 cursor-default bg-linear-to-b from-popover'>
        <IconChevronUp className='mx-auto size-4.5 sm:size-4' />
      </SelectScrollUpArrow>
      <SelectList className={cn('max-h-(--list-height) overflow-y-auto p-1', className)}>
        {children}
      </SelectList>
      <SelectScrollDownArrow className='absolute inset-x-0 bottom-0 z-10 h-6 cursor-default bg-linear-to-t from-popover'>
        <IconChevronDown className='mx-auto size-4.5 sm:size-4' />
      </SelectScrollDownArrow>
    </SelectContent>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof SdkSelectItem<string>>, 'children'> & {
  children?: React.ReactNode;
}): React.ReactElement {
  return (
    <SdkSelectItem
      className={cn(
        "grid min-h-8 cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground sm:min-h-7 sm:text-sm data-disabled:pointer-events-none data-disabled:opacity-64 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <SelectItemIndicator className='col-start-1'>
        <svg
          aria-hidden='true'
          fill='none'
          height='24'
          stroke='currentColor'
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth='2'
          viewBox='0 0 24 24'
          width='24'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path d='M5.252 12.7 10.2 18.63 18.748 5.37' />
        </svg>
      </SelectItemIndicator>
      <SelectItemText className='col-start-2 min-w-0 wrap-anywhere'>{children}</SelectItemText>
    </SdkSelectItem>
  );
}
