'use client';

import {
  ScrollArea as SdkScrollArea,
  ScrollAreaViewport,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
} from '@ui-sdk/react/scroll-area';
import type React from 'react';

import { cn } from '~/lib/utils';

export function ScrollArea({
  className,
  children,
  scrollFade = false,
  scrollbarGutter = false,
  fill = false,
  clampContentMinWidth = true,
  overscrollContain = false,
  ...props
}: React.ComponentProps<typeof SdkScrollArea> & {
  scrollFade?: boolean;
  scrollbarGutter?: boolean;
  fill?: boolean;
  clampContentMinWidth?: boolean;
  overscrollContain?: boolean;
}): React.ReactElement {
  return (
    <SdkScrollArea
      className={cn('group/scroll-area flex size-full min-h-0 flex-col', className)}
      scrollHideDelay={300}
      {...props}
    >
      <ScrollAreaViewport
        className={cn(
          'h-full min-h-0 flex-1 rounded-[inherit] transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background',
          overscrollContain &&
            'group-data-overflow-x/scroll-area:overscroll-x-contain group-data-overflow-y/scroll-area:overscroll-y-contain',
          scrollFade &&
            'mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] [--fade-size:1.5rem] [--scroll-area-overflow-x-end:inherit] [--scroll-area-overflow-x-start:inherit] [--scroll-area-overflow-y-end:inherit] [--scroll-area-overflow-y-start:inherit]',
          scrollbarGutter &&
            'group-data-overflow-x/scroll-area:pb-2.5 group-data-overflow-y/scroll-area:pe-2.5',
        )}
        data-slot='scroll-area-viewport'
      >
        <ScrollAreaContent
          className={cn(fill && 'size-full', clampContentMinWidth && 'w-full min-w-0!')}
          data-slot='scroll-area-content'
        >
          {children}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollBar orientation='vertical' />
      <ScrollBar orientation='horizontal' />
      <ScrollAreaCorner data-slot='scroll-area-corner' />
    </SdkScrollArea>
  );
}

export function ScrollBar({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<typeof ScrollAreaScrollbar>): React.ReactElement {
  return (
    <ScrollAreaScrollbar
      className={cn(
        'm-1 flex opacity-0 transition-opacity data-visible:opacity-100 data-visible:delay-0 data-visible:duration-100 data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-1.5',
        className,
      )}
      data-slot='scroll-area-scrollbar'
      orientation={orientation}
      {...props}
    >
      <ScrollAreaThumb
        className='relative flex-1 rounded-full bg-foreground/20'
        data-slot='scroll-area-thumb'
      />
    </ScrollAreaScrollbar>
  );
}
