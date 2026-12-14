/**
 * Keyboard shortcut that opens the overlay (issue 215).
 *
 * The manifest declares the shortcut under this command name (see manifest.ts), and the browser
 * sends it to `commands.onCommand` when the user presses the keys. This module imports nothing at
 * runtime, because manifest.ts imports the name and must not load the `browser` polyfill.
 *
 * The shortcut only opens the overlay, it never toggles. A toggle would close an open overlay, and
 * closing deletes the tab's draft, recording and error count (content/overlay-root.tsx,
 * `removeOverlay`). A key press is easy to do by accident, so it must not be able to destroy that
 * work. The user closes the overlay with its × button.
 */

/** The `commands` key in the manifest, and the name `commands.onCommand` receives. */
export const OPEN_OVERLAY_COMMAND = 'open-overlay';

export interface OverlayCommandDeps {
  /** Open the overlay in a tab. Mount only: never close it (see overlay-controller `reinject`). */
  readonly open: (tabId: number) => Promise<unknown>;
  /** The active tab's id, for a browser that sends no tab with the command. */
  readonly activeTabId: () => Promise<number | undefined>;
}

export type OverlayCommandHandler = (command: string, tab?: { id?: number }) => Promise<void>;

export function createOverlayCommandHandler(deps: OverlayCommandDeps): OverlayCommandHandler {
  return async function onCommand(command, tab): Promise<void> {
    if (command !== OPEN_OVERLAY_COMMAND) {
      return;
    }
    try {
      const tabId = typeof tab?.id === 'number' ? tab.id : await deps.activeTabId();
      if (tabId === undefined) {
        return;
      }
      await deps.open(tabId);
    } catch {
      // Restricted pages (chrome://, about:) and closed tabs fail quietly (issue 215).
    }
  };
}
