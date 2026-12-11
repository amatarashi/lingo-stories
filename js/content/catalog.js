import { S } from '../engine/vocab.js';
import { catalog } from './catalog-data.js';
import { DEMO_EPISODES, IS_DEMO } from './edition.js';

export const STORIES = catalog.map(story => ({
  ...story,
  episodes: story.episodes.map(([id, title, about, revision = 1], i) => ({
    id, title, about, revision, n: i + 1, story: story.id,
    load: !IS_DEMO || DEMO_EPISODES.includes(id)
      ? () => import('./' + id.toLowerCase().replace('-', '') + '.js')
      : undefined,
  })),
}));

export const storyById = id => STORIES.find(s => s.id === id);
export const episodeById = id => STORIES.flatMap(s => s.episodes).find(e => e.id === id);
const current = (value, { revision }) => value && (value.revision ?? 1) === revision ? value : null;
export const episodeSave = ep => current(S.eps[ep.id], ep);
export const episodeCheckpoint = ep => current(S.checkpoints[ep.id], ep);

export function epStatus(ep) {
  if (IS_DEMO && !ep?.load) return 'club';
  if (episodeSave(ep)?.done) return 'done';
  return ep.load ? 'open' : 'soon';
}

export function storyNext(s) {
  if (IS_DEMO) return s.episodes.find(e => e.load) || s.episodes[0];
  return s.episodes.find(e => epStatus(e) !== 'done') || s.episodes[s.episodes.length - 1];
}
export const storyDone = s => s.episodes.filter(e => (!IS_DEMO || e.load) && episodeSave(e)?.done).length;
