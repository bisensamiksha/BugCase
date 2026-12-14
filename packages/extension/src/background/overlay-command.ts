/**
 * Keyboard shortcut that opens the overlay (#215).
 *
 * The manifest declares the shortcut under this command name (see manifest.ts), and the browser
 * sends it to `commands.onCommand` when the user presses the keys. This module imports nothing at
 * runtime, because manifest.ts imports the name and must not load the `browser` polyfill.
 */

/** The `commands` key in the manifest, and the name `commands.onCommand` receives. */
export const OPEN_OVERLAY_COMMAND = 'open-overlay';
