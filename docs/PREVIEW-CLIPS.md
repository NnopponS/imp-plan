# Prerendered previews
The existing SVG covers remain the first paint and the motion-free fallback. Each authored animation has a silent 20 FPS clip rendered from the source at the original beat; mobile uses its original alternate crops. Default illustrated rules examples use the existing animated scene, not new artwork. Settings-specific and scrollable live examples are unchanged. The clips are not required for offline practice.

Playback uses one format per visible asset (H.264 when supported, otherwise VP8). Offscreen and hidden/background surfaces release the decoder. The weakest reported devices play at most two covers near the viewport centre; other covers still preserve their original artwork. Motion off, system reduction, data saver, or a media error keeps the original artwork. Unopened details and offscreen covers do not load clips.

Regenerate locally after editing source animation:
1. Install FFmpeg and run `npm ci` and `npx playwright install chromium`.
2. `node scripts/render-cover-clips.mjs` (optional cover filenames without the extension).
3. `npm run dev -- --host 127.0.0.1 --port 4187 --strictPort`, then in another terminal `node scripts/render-rule-clips.mjs` (optional game IDs).
4. Run `npm run previews:index` and commit the new media and generated index together. Build verifies the complete file set and per-asset and total byte budgets.
