// Exercise the shared page's actual loader handler for both backend platforms.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/^function syncLoaderToggle\([^]*?^}/m)[0];
const classList = () => ({toggle() {}});
const buttons = ['vanilla', 'fabric', 'forge', 'neoforge', 'horizon', 'bedrock'].map(loader => ({
  dataset: {loader}, hidden: loader === 'bedrock', disabled: loader === 'bedrock', classList: classList(),
}));
const properties = {};
const toggle = {classList: classList(), style: {setProperty(name, value) { properties[name] = value; }}};
const ctx = vm.createContext({
  STATE: {platform: 'win32'}, NEW: {loader: 'bedrock', critclient: false, version: '1.21.4'},
  CRITCLIENT: {creationPack: null}, ccLoadersFor: () => ['fabric'],
  $: () => toggle, $$: () => buttons,
});
vm.runInContext(source, ctx);
const bedrock = buttons.at(-1);
ctx.syncLoaderToggle();
assert.equal(bedrock.hidden, false);
assert.equal(bedrock.disabled, false);
assert.equal(properties['--loader-count'], 6);
assert.equal(properties['--idx'], 5);

ctx.STATE.platform = 'linux';
ctx.syncLoaderToggle();
assert.equal(bedrock.hidden, true);
assert.equal(bedrock.disabled, true);
assert.equal(ctx.NEW.loader, 'vanilla');
assert.equal(properties['--loader-count'], 5);
assert.equal(properties['--idx'], 0);
ctx.NEW.loader = 'horizon';
ctx.syncLoaderToggle();
assert.equal(properties['--idx'], 4);

ctx.NEW.loader = 'fabric';
ctx.NEW.critclient = true;
ctx.CRITCLIENT.creationPack = {fabric: {'1.21.4': true}};
ctx.syncLoaderToggle();
assert.deepEqual(buttons.filter(b => !b.disabled).map(b => b.dataset.loader), ['fabric']);
ctx.STATE.platform = 'win32';
ctx.syncLoaderToggle();
assert.equal(bedrock.hidden, false);
assert.equal(bedrock.disabled, true);
assert.equal(properties['--loader-count'], 6);

ctx.NEW.critclient = false;
ctx.syncLoaderToggle();
assert.equal(bedrock.disabled, false);
ctx.STATE.platform = undefined;
ctx.syncLoaderToggle();
assert.equal(bedrock.hidden, true);
assert.equal(bedrock.disabled, true);
