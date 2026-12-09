'use client';

import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip';
import type React from 'react';

import { cn } from '~/lib/utils';

export { Tooltip, TooltipTrigger };

export function TooltipPopup({
  className,
  align = 'center',
  sideOffset = 4,
  side = 'top',
  ...props
}: React.ComponentProps<typeof TooltipContent>): React.ReactElement {
  return (
    <TooltipContent
      align={align}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        'relative z-50 max-w-(--available-width) origin-(--transform-origin) rounded-md border bg-popover px-2 py-1 text-xs text-balance text-popover-foreground shadow-md/5 transition-[scale,opacity] not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:scale-98 data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:scale-98 data-starting-style:opacity-0 motion-reduce:transition-none dark:before:shadow-[0_-1px_--theme(--color-white/6%)]',
        className,
      )}
      {...props}
    />
  );
}
