// Build a standalone public demo from just the episodes approved for delivery.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
import { root } from './check-rights.mjs';
import { catalog } from '../js/content/catalog-data.js';
import { DEMO_EPISODES } from '../js/content/edition.js';
import { episodeById } from '../js/content/catalog.js';

const out = path.join(root, '.runtime/demo', Date.now().toString());
const jobs = JSON.parse(execFileSync(process.execPath, ['tools/voice-jobs.mjs', '--demo'], { cwd: root }));
const entries = DEMO_EPISODES.map(episodeById);
const episodes = await Promise.all(entries.map(async e => (await e.load()).default));
const idOf = id => id.toLowerCase().replace('-', '');
const builders = {
  radio: 'js/stories/a/loc-radio.js',
  flat: 'js/stories/d/loc-flat.js',
  label: 'js/stories/d/loc-label.js',
  studio: 'js/stories/d/loc-label.js',
  street: 'js/stories/d/loc-street.js',
};
const files = new Set([
  'index.html', 'privacy.html', 'rights.html', 'THIRD_PARTY_NOTICES.md', '.nojekyll',
  'js/app.js', 'js/content/catalog.js', 'js/content/common.js', 'js/content/episode.js', 'js/stories/stage.js',
  'assets/models/props_interior.glb', 'assets/models/anim_ual1.glb', 'assets/models/anim_ual2.glb',
  ...catalog.map(s => s.poster.split('?')[0]),
  ...jobs.map(job => 'assets/voice/' + job.key + '.mp3'),
]);
for (const dir of ['js/engine', 'js/play', 'vendor', 'docs/rights/licenses']) {
  for (const file of readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    if (dir.startsWith('docs/') && !file.name.endsWith('.txt')) continue;
    const rel = path.relative(root, path.join(file.parentPath, file.name)).split(path.sep).join('/');
    files.add(rel);
  }
}

for (const ep of episodes) {
  files.add('js/content/' + idOf(ep.id) + '.js');
  for (const scene of Object.values(ep.scenes)) {
    assert.ok(builders[scene.loc], 'Unknown demo location: ' + scene.loc);
    files.add(builders[scene.loc]);
  }
  for (const def of Object.values(ep.chars)) {
    if (!def.model) continue;
    files.add('assets/models/m_' + def.model + '.glb');
    if (def.mobileModel) files.add('assets/models/mobile/m_' + def.model + '.glb');
  }
}
function write(file, body) {
  const target = path.join(out, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, body);
}
for (const file of files) {
  const source = path.join(root, file);
  assert.ok(existsSync(source), 'Missing demo file: ' + file);
  const target = path.join(out, file);
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(source, target);
}
const privacy = readFileSync(path.join(root, 'privacy.html'), 'utf8')
  .replace('GitHub Pages, Google Fonts и Telegram', 'OpenAI Sites, Google Fonts и Telegram')
  .replace('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub', 'https://openai.com/policies/privacy-policy/">OpenAI');
write('privacy.html', privacy);

const demoCatalog = catalog.map(story => {
  const publicStory = story.episodes.some(([id]) => DEMO_EPISODES.includes(id));
  return {
    ...story,
    ...(!publicStory ? { pitch: '', hook: '', hookRu: '', cast: [] } : {}),
    episodes: story.episodes.map(([id, title, about]) => [id, title, DEMO_EPISODES.includes(id) ? about : '']),
  };
});
write('js/content/catalog-data.js', 'export const catalog = ' + JSON.stringify(demoCatalog, null, 2) + ';\n');
write('js/content/edition.js', 'export const IS_DEMO = true;\nexport const DEMO_EPISODES = ' + JSON.stringify(DEMO_EPISODES) + ';\n');
execFileSync(process.execPath, ['tools/stamp.mjs', out], { cwd: root, stdio: 'inherit' });

const shippedEpisodes = readdirSync(path.join(out, 'js/content')).filter(file => /^[a-d]\d{2}\.js$/.test(file)).sort();
assert.deepEqual(shippedEpisodes, DEMO_EPISODES.map(id => idOf(id) + '.js').sort());
assert.equal(readdirSync(path.join(out, 'assets/voice')).length, jobs.length);
for (const entry of catalog.flatMap(s => s.episodes)) {
  const [id] = entry;
  if (!DEMO_EPISODES.includes(id)) {
    const file = 'js/content/' + idOf(id) + '.js';
    assert.ok(!existsSync(path.join(out, file)), 'Closed episode in demo: ' + id);
  }
}
console.log('DEMO_RELEASE=' + out);
