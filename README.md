# my-videos
Remotion video project with the Remotion skill for Claude Code (`.claude/skills/remotion/`).

## Commands

- Install: `npm install`
- Preview: `npm run dev`
- Render: `npx remotion render`

Rendered videos go to `out/` (not committed). Remotion is free for individuals and teams of up to 3. See https://www.remotion.dev/docs/license for company use.

## Rendering 3D videos in the cloud

Cloud sessions have no GPU, so 3D (Three.js) compositions render with software WebGL.
Rendering several frames at once there produces random glitched frames. Render 3D
compositions one frame at a time:

```bash
npx remotion render GumShort out/gum-short.mp4 --gl=swangle --concurrency=1
```
