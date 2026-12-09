'use client';

import { MenuContextTrigger } from '@ui-sdk/react/menu';
import type React from 'react';

import { Menu, MenuItem, MenuPopup } from '~/components/ui/menu';

export { Menu as ContextMenu, MenuItem as ContextMenuItem };

export function ContextMenuTrigger({
  disabled,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof MenuContextTrigger>): React.ReactElement {
  return (
    <MenuContextTrigger
      disabled={disabled}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const opensMenu = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
        if (disabled || event.defaultPrevented || event.repeat || !opensMenu) return;

        // macOS Chrome does not dispatch a contextmenu event on Shift+F10.
        event.preventDefault();
        const { left, bottom } = event.currentTarget.getBoundingClientRect();
        event.currentTarget.dispatchEvent(
          new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            button: 2,
            clientX: left,
            clientY: bottom,
          }),
        );
      }}
      {...props}
    />
  );
}

export function ContextMenuPopup(
  props: React.ComponentProps<typeof MenuPopup>,
): React.ReactElement {
  return <MenuPopup {...props} />;
}
