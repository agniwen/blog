import {
  Popover,
  PopoverContent as SdkPopoverContent,
  PopoverTrigger,
} from '@ui-sdk/react/popover';
import type * as React from 'react';

import { cn } from '~/lib/utils';

import '~/components/tiptap/ui-primitive/popover/popover.css';

function PopoverContent({
  className,
  align = 'center',
  side = 'bottom',
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof SdkPopoverContent>): React.ReactElement {
  return (
    <SdkPopoverContent
      align={align}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        'tiptap-popover z-50 flex w-72 origin-(--transform-origin) flex-col gap-4 rounded-2xl bg-popover p-4 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/5 outline-hidden duration-100 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95 data-starting-style:animate-in data-starting-style:fade-in-0 data-starting-style:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}

export { Popover, PopoverContent, PopoverTrigger };
