import { S } from '../engine/vocab.js';
import { catalog } from './catalog-data.js';
import { DEMO_EPISODES, IS_DEMO } from './edition.js';

export const STORIES = catalog.map(story => ({
  ...story,
  episodes: story.episodes.map(([id, title, about], i) => ({
    id, title, about, n: i + 1, story: story.id,
    load: !IS_DEMO || DEMO_EPISODES.includes(id)
      ? () => import('./' + id.toLowerCase().replace('-', '') + '.js')
      : undefined,
  })),
}));

export const storyById = id => STORIES.find(s => s.id === id);
export const episodeById = id => STORIES.flatMap(s => s.episodes).find(e => e.id === id);

export function epStatus(ep) {
  if (IS_DEMO && !ep?.load) return 'club';
  if (S.eps[ep.id]?.done) return 'done';
  return ep.load ? 'open' : 'soon';
}

export function storyNext(s) {
  if (IS_DEMO) return s.episodes.find(e => e.load) || s.episodes[0];
  return s.episodes.find(e => epStatus(e) !== 'done') || s.episodes[s.episodes.length - 1];
}
export const storyDone = s => s.episodes.filter(e => (!IS_DEMO || e.load) && S.eps[e.id]?.done).length;
