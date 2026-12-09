import * as React from 'react';

import { Badge } from '~/components/tiptap/ui-primitive/badge';
// --- UI Primitives ---
import type { ButtonProps } from '~/components/tiptap/ui-primitive/button';
import { Button } from '~/components/tiptap/ui-primitive/button';
import { DropdownMenuItem } from '~/components/tiptap/ui-primitive/dropdown-menu';
// --- Tiptap UI ---
import type { Level, UseHeadingConfig } from '~/components/tiptap/ui/heading-button';
import { HEADING_SHORTCUT_KEYS, useHeading } from '~/components/tiptap/ui/heading-button';
import { useTiptapEditor } from '~/hooks/use-tiptap-editor';
// --- Lib ---
import { parseShortcutKeys } from '~/lib/tiptap-utils';

export interface HeadingButtonProps extends Omit<ButtonProps, 'type'>, UseHeadingConfig {
  asMenuItem?: boolean;
  /**
   * Optional text to display alongside the icon.
   */
  text?: string;
  /**
   * Optional show shortcut keys in the button.
   * @default false
   */
  showShortcut?: boolean;
}

export function HeadingShortcutBadge({
  level,
  shortcutKeys = HEADING_SHORTCUT_KEYS[level],
}: {
  level: Level;
  shortcutKeys?: string;
}) {
  return <Badge>{parseShortcutKeys({ shortcutKeys })}</Badge>;
}

/**
 * Button component for toggling heading in a Tiptap editor.
 *
 * For custom button implementations, use the `useHeading` hook instead.
 */
export function HeadingButton({
  ref,
  asMenuItem = false,
  editor: providedEditor,
  level,
  text,
  hideWhenUnavailable = false,
  onToggled,
  showShortcut = false,
  onClick,
  children,
  ...buttonProps
}: HeadingButtonProps & { ref?: React.RefObject<HTMLButtonElement | null> }) {
  const { editor } = useTiptapEditor(providedEditor);
  const { isVisible, canToggle, isActive, handleToggle, label, Icon, shortcutKeys } = useHeading({
    editor,
    level,
    hideWhenUnavailable,
    onToggled,
  });

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      handleToggle();
    },
    [handleToggle, onClick],
  );

  if (!isVisible) {
    return null;
  }

  const button = (
    <Button
      type='button'
      data-style='ghost'
      data-active-state={isActive ? 'on' : 'off'}
      tabIndex={asMenuItem ? undefined : -1}
      disabled={asMenuItem ? undefined : !canToggle}
      data-disabled={asMenuItem ? undefined : !canToggle}
      aria-label={label}
      aria-pressed={asMenuItem ? undefined : isActive}
      tooltip={label}
      onClick={asMenuItem ? onClick : handleClick}
      {...buttonProps}
      ref={ref}
    >
      {children ?? (
        <>
          <Icon className='tiptap-button-icon' />
          {text && <span className='tiptap-button-text'>{text}</span>}
          {showShortcut && <HeadingShortcutBadge level={level} shortcutKeys={shortcutKeys} />}
        </>
      )}
    </Button>
  );

  return asMenuItem ? (
    <DropdownMenuItem disabled={!canToggle} label={label} onSelect={handleToggle} render={button} />
  ) : (
    button
  );
}

HeadingButton.displayName = 'HeadingButton';
