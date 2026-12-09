'use client';

import {
  Menu as SdkMenu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel as SdkMenuGroupLabel,
  MenuItem as SdkMenuItem,
  MenuSeparator as SdkMenuSeparator,
  MenuTrigger,
} from '@ui-sdk/react/menu';
import type * as React from 'react';

import { cn } from '~/lib/utils';

export { MenuGroup, MenuTrigger };

export function Menu({
  modal = true,
  ...props
}: React.ComponentProps<typeof SdkMenu>): React.ReactElement {
  return <SdkMenu modal={modal} {...props} />;
}

export function MenuPopup({
  className,
  align = 'center',
  side = 'bottom',
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof MenuContent>): React.ReactElement {
  return (
    <MenuContent
      align={align}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        "relative z-50 max-h-(--available-height) origin-(--transform-origin) overflow-y-auto rounded-lg border bg-popover p-1 shadow-lg/5 outline-none not-dark:bg-clip-padding not-[class*='w-']:min-w-32 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] focus:outline-none dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        className,
      )}
      {...props}
    />
  );
}

export function MenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof SdkMenuItem> & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}): React.ReactElement {
  return (
    <SdkMenuItem
      className={cn(
        "flex min-h-8 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-inset:ps-8 data-[variant=destructive]:text-destructive-foreground sm:min-h-7 sm:text-sm data-disabled:pointer-events-none data-disabled:opacity-64 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0 [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4",
        className,
      )}
      data-inset={inset}
      data-variant={variant}
      {...props}
    />
  );
}

export function MenuGroupLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof SdkMenuGroupLabel> & {
  inset?: boolean;
}): React.ReactElement {
  return (
    <SdkMenuGroupLabel
      className={cn(
        'px-2 py-1.5 text-xs font-medium text-muted-foreground data-inset:ps-9 sm:data-inset:ps-8',
        className,
      )}
      data-inset={inset}
      {...props}
    />
  );
}

export function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SdkMenuSeparator>): React.ReactElement {
  return <SdkMenuSeparator className={cn('mx-2 my-1 h-px bg-border', className)} {...props} />;
}
