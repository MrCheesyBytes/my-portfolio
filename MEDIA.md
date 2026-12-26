# Images and videos to make

The site is complete without any of these. Each file has a reserved place: put it in `public/media/` with the exact name below, push, and it appears. Run `npm run dev` to see labelled boxes where files are still missing.

The 3D model is drawn live in code, so you don't need to generate anything for the hero.

## Make with Gemini

**The look to keep everywhere:** bright, clean, soft daylight, matte white painted metal, and only three strong colours: red `#E0362C`, blue `#1F4FD8`, yellow `#F5B912`. No dark rooms, neon, hooded hackers, padlocks, shields, floating code or readable text.

For each video, generate the still image first. Then give Gemini that still as the starting frame for the video. This keeps the style matched, and the still doubles as the image shown before the video loads.

### 1. Cables: `cables.jpg`, then `cables.mp4`

Where: full width, between the lab and About. Shape: 16:9. Length: about 8 seconds, looping.

Image prompt:

> Macro product photograph of a matte white network patch panel, wide 16:9. Three thick ethernet cables, one red (#E0362C), one blue (#1F4FD8) and one yellow (#F5B912), sweep in smooth curves across the frame from left to right and plug into a neat row of ports. Pale blue-grey background (#DCE3E8). Soft daylight from the upper left, gentle shadows, shallow depth of field, very clean and minimal, like a scale model. No text, no logos, no labels, no people.

Video prompt (attach the image as the first frame):

> Slow, steady camera slide to the right along the cables, keeping them in focus. Small link lights on the ports blink softly at uneven intervals. Nothing else moves. Constant speed, no cuts, no zoom, no text. The last frame closely matches the first so it can loop.

### 2. Plugging in: `plug-in.jpg`, then `plug-in.mp4`

Where: beside "This port is open" in the yellow contact section. Shape: 9:16, cropped to 4:5, so keep the action in the middle. Length: 4 to 8 seconds, plays once.

Image prompt:

> Vertical 9:16 macro photograph. A single matte white network wall port in the centre of a flat, solid yellow (#F5B912) wall. A white ethernet plug on a white cable hangs just in front of the port, not yet connected. Soft daylight, one crisp soft-edged shadow, minimal, lots of empty yellow space. No text, no logos, no hands.

Video prompt (attach the image as the first frame):

> The white plug moves smoothly forward and clicks into the port. A moment later a small green light on the port turns on and stays on. The cable settles gently. Fixed camera, no cuts, no text. Hold still for the last two seconds.

### 3. Project covers (optional): `project-scanner.jpg`, `project-chat.jpg`

Only needed if you publish those two projects (see `src/lib/content.ts`). Shape: 3:2.

Scanner:

> Clean 3D render, 3:2. A grid of small matte white doors on a pale blue-grey (#DCE3E8) board, seen from above at an angle. Most are closed. Three stand open, showing solid red, blue and yellow inside. Soft daylight, soft shadows, scale-model look. No text.

Chat:

> Clean 3D render, 3:2. Two matte white boxes stand apart on a pale blue-grey (#DCE3E8) board, joined by one thick blue (#1F4FD8) tube. A small yellow (#F5B912) sealed capsule is halfway along the tube. Soft daylight, soft shadows, scale-model look. No text.

## Use real ones, not Gemini

An employer may ask about these, so they need to be genuine.

| File | What it is | Shape |
| --- | --- | --- |
| `portrait.jpg` | A real photo of you, in daylight against a plain light wall | 4:5, at least 1000 × 1250 |
| `lab-rules.png` | Screenshot of your pfSense rules page | 16:9 |
| `lab-splunk.png` | Screenshot of Splunk with your firewall logs | 16:9 |
| `lab-topology.png` | Screenshot of the VMs in VMware Workstation | 16:9 |

Before you add screenshots, blur public IP addresses, usernames, licence keys and passwords.

## Before you push

- Videos: MP4 (H.264), 1080p, under 4 MB. Sound isn't used, so strip it.
- Images: under 400 KB, up to 2000 px wide.
- Check for a visible Gemini mark in a corner and crop if it distracts.

This command shrinks a video and removes its sound:

```bash
ffmpeg -i input.mp4 -an -c:v libx264 -crf 26 -preset slow -vf "scale='min(1920,iw)':-2" -pix_fmt yuv420p -movflags +faststart cables.mp4
```
