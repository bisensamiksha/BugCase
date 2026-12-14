import { describe, expect, it, vi } from 'vitest';

import { createOverlayCommandHandler, OPEN_OVERLAY_COMMAND } from './overlay-command';

/** Handler wired to an active tab 9 and an `open` that succeeds, unless overridden (issue 215). */
function makeHandler(
  overrides: {
    open?: (tabId: number) => Promise<unknown>;
    activeTabId?: () => Promise<number | undefined>;
  } = {},
) {
  const open = vi.fn(overrides.open ?? (() => Promise.resolve({ ok: true })));
  const activeTabId = vi.fn(
    overrides.activeTabId ?? (() => Promise.resolve<number | undefined>(9)),
  );
  const handler = createOverlayCommandHandler({ open, activeTabId });
  return { handler, open, activeTabId };
}

describe('createOverlayCommandHandler', () => {
  it('opens the overlay on the tab that came with the command', async () => {
    const { handler, open, activeTabId } = makeHandler();
    await handler('open-overlay', { id: 7 });
    expect(open).toHaveBeenCalledWith(7);
    expect(activeTabId).not.toHaveBeenCalled();
  });

  it('opens on the active tab when the command has no tab', async () => {
    const { handler, open, activeTabId } = makeHandler();
    await handler('open-overlay');
    expect(activeTabId).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(9);
  });

  it('opens on the active tab when the tab has no id', async () => {
    const { handler, open, activeTabId } = makeHandler();
    await handler('open-overlay', {});
    expect(activeTabId).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(9);
  });

  it('does not open when there is no tab and no active tab', async () => {
    const { handler, open } = makeHandler({ activeTabId: () => Promise.resolve(undefined) });
    await handler('open-overlay');
    expect(open).not.toHaveBeenCalled();
  });

  it('ignores other commands', async () => {
    const { handler, open, activeTabId } = makeHandler();
    await handler('something-else', { id: 7 });
    expect(open).not.toHaveBeenCalled();
    expect(activeTabId).not.toHaveBeenCalled();
  });

  it('resolves when open rejects', async () => {
    const { handler } = makeHandler({ open: () => Promise.reject(new Error('boom')) });
    await expect(handler('open-overlay', { id: 7 })).resolves.toBeUndefined();
  });

  it('resolves and does not open when activeTabId rejects', async () => {
    const { handler, open } = makeHandler({ activeTabId: () => Promise.reject(new Error('boom')) });
    await expect(handler('open-overlay')).resolves.toBeUndefined();
    expect(open).not.toHaveBeenCalled();
  });

  it('resolves when open reports a restricted page', async () => {
    const { handler } = makeHandler({
      open: () => Promise.resolve({ ok: false, reason: 'Cannot access a chrome:// URL' }),
    });
    await expect(handler('open-overlay', { id: 7 })).resolves.toBeUndefined();
  });

  it('uses the command name open-overlay', () => {
    expect(OPEN_OVERLAY_COMMAND).toBe('open-overlay');
  });
});
