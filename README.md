# Danindu Bataduwage: portfolio

A one-page portfolio built around an interactive 3D model of my pfSense lab. Visitors can change four firewall rules and watch the effect on the network.

Built with Next.js (static export), React, TypeScript and Three.js.

## Run it

```bash
npm install
npm run dev
```

## Change it

| What | Where |
| --- | --- |
| All text, links, skills, education, projects | `src/lib/content.ts` |
| Firewall rules and their messages | `src/lib/rules.ts` |
| The 3D model, camera stops and traffic | `src/lib/labScene.ts` |
| Colours, type and layout | `src/app/globals.css` |
| Images and videos | `public/media/`, listed in `MEDIA.md` |

`public/lab-still.jpg` is shown when a browser can't run WebGL. `public/share.jpg` is the link preview image.

## Deploy to Cloudflare Pages

Build command `npm run build`, output directory `out`. Set `NEXT_PUBLIC_SITE_URL` to your custom domain if you have one, so link previews use it. Security headers are in `public/_headers`.

## Licence

MIT
