# Maheswaran M, portfolio

A 3D developer portfolio: an animated character at his desk, a backlit keyboard where every key is a skill, and a page for each project. Built with Next.js, TypeScript, React Three Fiber and custom GLSL.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Use `npm run build && npm start` to try the production version.

## Change the content

Everything the site says is in `lib/content.ts`, including the numbers under the introduction (`stats`).

- **Add a project:** put a 1280 x 800 image in `public/work` (and a 624 x 1312 phone image if you have one), then add an entry to `projects`. The card, the project page and the 3D screens pick it up.  Optional fields: `team`, `note` and `stores` (app store links).
- **Change skills:** edit `skills`. Each group is one row of keys.
- **Update the resume:** replace `public/Maheswaran-M-Resume.pdf`.

## Put it online

1. Push this folder to a GitHub repository.
2. Import the repository at vercel.com. The defaults work.
3. Add the environment variable `NEXT_PUBLIC_SITE_URL` with your live address, then redeploy. Link previews, the sitemap and canonical URLs use it.

## How it works

| File | What it does |
| --- | --- |
| `components/three/Hero.tsx` | The character. A depth map (`public/depth.png`) gives the picture real volume, and shaders make him breathe, type, blink and look towards the pointer. |
| `components/three/panels.ts` | The floating glass panels, and the editor that types its code. |
| `components/three/Studio.tsx` | Lighting, reflections, the mirror floor and the glow. Rendering pauses when a scene is off screen. |
| `components/three/Keyboard.tsx` | The skills keyboard. |
| `components/three/Devices.tsx` | The laptop and phone on project pages. Drag to turn them. |
| `components/Architecture.tsx` | The playable system diagram for MakeMyStay. |

With reduced motion turned on, the 3D stays still. Without WebGL, pictures take its place and all the content still works.

Mona Sans is used under the SIL Open Font License (`app/fonts`).
# Maheswaran_portfolio
