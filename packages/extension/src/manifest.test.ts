import { describe, expect, it } from 'vitest';

import { buildManifest, type Target } from './manifest';

function optionsUi(target: Target): { page?: string; open_in_tab?: boolean } | undefined {
  return (buildManifest(target) as { options_ui?: { page?: string; open_in_tab?: boolean } })
    .options_ui;
}

describe('buildManifest options_ui', () => {
  it.each(['chrome', 'firefox'] as const)('registers the settings page for %s', (target) => {
    const ui = optionsUi(target);
    expect(ui?.page).toBe('src/options/options.html');
    expect(ui?.open_in_tab).toBe(true);
  });
});

describe('buildManifest commands', () => {
  // Issue 215: a keyboard shortcut opens the overlay. Same entry in both builds (Chrome/Firefox parity).
  it.each(['chrome', 'firefox'] as const)('declares the open-overlay shortcut for %s', (target) => {
    const manifest = buildManifest(target) as { commands?: Record<string, unknown> };
    expect(manifest.commands).toEqual({
      'open-overlay': {
        suggested_key: { default: 'Alt+Shift+B' },
        description: 'Open the BugCase overlay',
      },
    });
  });
});

describe('buildManifest permissions', () => {
  // Issue 215: a `commands` shortcut needs no permission and grants `activeTab` like a toolbar click, so
  // adding it must not change any permission list (CONTRIBUTING: do not broaden permissions).
  it.each(['chrome', 'firefox'] as const)(
    'keeps the permission lists unchanged for %s',
    (target) => {
      const manifest = buildManifest(target) as {
        permissions?: string[];
        optional_permissions?: string[];
        optional_host_permissions?: string[];
      };
      expect(manifest.permissions).toEqual([
        'activeTab',
        'storage',
        'scripting',
        'downloads',
        'tabs',
        'debugger',
      ]);
      expect(manifest.optional_permissions).toEqual(['cookies', 'management', 'history']);
      expect(manifest.optional_host_permissions).toEqual(['<all_urls>']);
    },
  );
});

describe('buildManifest homepage_url', () => {
  it.each(['chrome', 'firefox'] as const)('links the canonical site for %s', (target) => {
    const manifest = buildManifest(target) as { homepage_url?: string };
    expect(manifest.homepage_url).toBe('https://bisensamiksha.github.io/BugCase/');
  });
});
