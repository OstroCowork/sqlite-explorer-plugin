'use strict';

function activate(ctx) {
  ctx.commands.registerCommand('sqlite-explorer.open', (args) => {
    const table = args && typeof args === 'object' && args.table ? String(args.table) : '';
    ctx.drawer.open({
      viewId: 'sqlite-explorer',
      tabKey: 'sqlite-explorer',
      title: table ? `SQLite · ${table}` : 'SQLite Explorer',
      icon: 'database',
      data: { initialTable: table },
    });
    return { ok: true };
  });
}

function deactivate() {
  // subscriptions auto-disposed by PluginHostRuntime
}

function getManifest() {
  return require('./package.json');
}

module.exports = { activate, deactivate, getManifest };
