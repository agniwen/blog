import {
  Menu,
  MenuContent,
  MenuItem as DropdownMenuItem,
  MenuTrigger as DropdownMenuTrigger,
} from '@ui-sdk/react/menu';
import type * as React from 'react';

import { cn } from '~/lib/utils';

import '~/components/tiptap/ui-primitive/dropdown-menu/dropdown-menu.css';

function DropdownMenu({
  modal = false,
  ...props
}: React.ComponentProps<typeof Menu>): React.ReactElement {
  return <Menu modal={modal} {...props} />;
}

function DropdownMenuContent({
  className,
  align = 'start',
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof MenuContent>): React.ReactElement {
  return (
    <MenuContent
      align={align}
      sideOffset={sideOffset}
      className={cn('tiptap-dropdown-menu border-0 bg-transparent p-0', className)}
      {...props}
    />
  );
}

export { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger };
