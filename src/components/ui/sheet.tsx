'use client';

import { IconX } from '@tabler/icons-react';
import {
  Dialog as Sheet,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger as SheetTrigger,
} from '@ui-sdk/react/dialog';
import type React from 'react';

import { Button } from '~/components/ui/button';
import { ScrollArea } from '~/components/ui/scroll-area';
import { cn } from '~/lib/utils';

export { Sheet, SheetTrigger };

export function SheetPopup({
  className,
  children,
  showCloseButton = true,
  side = 'right',
  variant = 'default',
  closeProps,
  'data-slot': slot = 'sheet-popup',
  ...props
}: Omit<React.ComponentProps<typeof DialogContent>, 'children'> & {
  children?: React.ReactNode;
  'data-slot'?: string;
  showCloseButton?: boolean;
  side?: 'right' | 'left' | 'top' | 'bottom';
  variant?: 'default' | 'inset';
  closeProps?: React.ComponentProps<typeof DialogClose>;
}): React.ReactElement {
  return (
    <>
      <DialogBackdrop className='fixed inset-0 bg-black/32 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none' />
      <DialogContent
        className={cn(
          'fixed inset-auto m-0 flex max-h-dvh min-h-0 w-full min-w-0 flex-col overflow-visible bg-popover text-popover-foreground shadow-lg/5 transition-[opacity,translate] duration-200 ease-in-out will-change-transform not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 max-sm:before:hidden dark:before:shadow-[0_-1px_--theme(--color-white/6%)]',
          side === 'bottom' &&
            'inset-x-0 bottom-0 max-h-[calc(100dvh-3rem)] border-t data-ending-style:translate-y-8 data-starting-style:translate-y-8',
          side === 'top' &&
            'inset-x-0 top-0 max-h-[calc(100dvh-3rem)] border-b data-ending-style:-translate-y-8 data-starting-style:-translate-y-8',
          side === 'left' &&
            'inset-y-0 start-0 w-[calc(100%-(--spacing(12)))] max-w-md border-e data-ending-style:-translate-x-8 data-starting-style:-translate-x-8',
          side === 'right' &&
            'inset-y-0 end-0 w-[calc(100%-(--spacing(12)))] max-w-md border-s data-ending-style:translate-x-8 data-starting-style:translate-x-8',
          variant === 'inset' &&
            'before:hidden sm:m-4 sm:rounded-2xl sm:border sm:before:rounded-[calc(var(--radius-2xl)-1px)] sm:**:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]',
          className,
        )}
        render={<div data-slot={slot} />}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClose
            aria-label='Close'
            className='absolute end-2 top-2'
            render={<Button size='icon' variant='ghost' />}
            {...closeProps}
          >
            <IconX className='size-4' />
          </DialogClose>
        )}
      </DialogContent>
    </>
  );
}

export function SheetHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn(
      'flex flex-col gap-2 p-6 in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pb-3 max-sm:pb-4',
      className,
    ),
    'data-slot': 'sheet-header',
  };

  return <div {...defaultProps} {...props} />;
}

export function SheetFooter({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'default' | 'bare';
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      'flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end',
      variant === 'default' && 'border-t bg-muted/72 py-4',
      variant === 'bare' &&
        'pt-4 pb-6 in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pt-3',
      className,
    ),
    'data-slot': 'sheet-footer',
  };

  return <div {...defaultProps} {...props} />;
}

export function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogTitle>): React.ReactElement {
  return (
    <DialogTitle
      className={cn('font-heading text-xl leading-none font-medium', className)}
      data-slot='sheet-title'
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescription>): React.ReactElement {
  return (
    <DialogDescription
      className={cn('text-sm text-muted-foreground', className)}
      data-slot='sheet-description'
      {...props}
    />
  );
}

export function SheetPanel({
  className,
  scrollFade = true,
  ...props
}: React.ComponentProps<'div'> & {
  scrollFade?: boolean;
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      'p-6 in-[[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t))]:pb-1 in-[[data-slot=sheet-popup]:has([data-slot=sheet-header])]:pt-1',
      className,
    ),
    'data-slot': 'sheet-panel',
  };

  return (
    <ScrollArea className='h-auto min-h-0 flex-1' overscrollContain scrollFade={scrollFade}>
      <div {...defaultProps} {...props} />
    </ScrollArea>
  );
}
