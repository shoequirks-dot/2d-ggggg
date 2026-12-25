import { buildStory } from './rendering/story.js';
const params = new URLSearchParams(location.search);
const manifestPath = params.get('manifest') || '/scenes/manifest.json';
let story = null;
try {
  const manifest = await (await fetch(manifestPath)).json();
  story = buildStory(manifest, document.getElementById('stage'));
  window.renderFrame = (f) => { story.renderFrame(Math.round(f)); };
  window.totalFrames = story.totalFrames;
  window.ready = true;
  console.log('story ready, frames:', story.totalFrames);
} catch (e) {
  console.error('story build failed:', e && e.message, e && e.stack);
  window.error = String(e && e.message || e);
}
