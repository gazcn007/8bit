# Carl Liu’s Night City

A walkable Three.js apartment overlooking Hong Kong's Victoria Harbour and a personal 8-bit game built with React, TypeScript and Vite.

![The arcade cabinet, timeline and Gadgets print beside a rainy window](docs/room.webp)

## Local development

```sh
npm ci
npm run dev
```

The room runs locally without an API key or external 3D models. The terminal and map have their own optional settings in [.env.example](.env.example).

## Exploring the apartment

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | W A S D | Left joystick |
| Look around | Drag or use arrow keys | Swipe |
| Jump to a room | Open Menu and select a room | Tap Menu and select a room |
| Zoom in on the timeline, Gadgets, computer or arcade | Click or aim and press E | Tap |
| Play or pause the piano | Click the piano or press E nearby | Tap the piano |
| Zoom out to the previous position | Esc or Zoom out | Zoom out |
| Return to the starting view | R or Reset view | Reset icon |
| Exit the arcade | Esc or Exit arcade | Home button |

The illustrated timeline combines work and education. The adjacent Gadgets print opens the collection. Turn left from the starting view and interact with either monitor, the keyboard or the open-frame PC to open Terminal. The menu also links to those pages and the game. If WebGL 2 is unavailable, the site offers the same destinations over a still skyline. The site uses a dark theme, starts with rain audio muted and honors reduced motion preferences.

![The workstation with a compact keyboard and open-frame ITX build](docs/desktop.webp)

The [kitchen entrance](docs/kitchen-entrance.webp) is beside the piano under the Hong Kong sign. Walk through it to reach the [sushi and whiskey island](docs/kitchen.webp). The [bedroom](docs/bedroom.webp) and [bathroom](docs/bathroom.webp) flank the door marked 042. The living room looks out over the neon skyline of Hong Kong, while the bedroom faces a lantern-lit mountain village.

Choose **Menu → Piano** or walk over to the keys to play [After Hours](src/assets/audio/after-hours.m4a), an original stereo synth-pop track at 96 BPM. Its two-minute loop loads on the first play. The illuminated strip follows the beat. Use the player at the top of the screen to pause or resume anywhere in the apartment. Opening the arcade pauses the music.

## Inside the arcade

The cabinet launches the original game at `/game`. Use the left and right arrows to run and the up arrow to jump, or use the on-screen gamepad. Hit blocks and meet characters to discover stories across four levels. The game stores your current level in the browser. When a later level is saved, the cabinet offers Continue game and Start over.

![The original portfolio game](screenshot.jpg)

## Working on the room

- [Home.tsx](src/pages/Home.tsx) connects the navigation, controls and arcade to React.
- [timeline.ts](src/data/timeline.ts) supplies the dates and content for both the wall print and its [close-up](docs/timeline.webp).
- [controller.ts](src/room/controller.ts) handles camera movement, collisions and hit testing.
- [desktop.ts](src/room/desktop.ts) models the [60-key keyboard](docs/keyboard.webp), coiled cable, mouse and [ITX build with an RTX 5080](docs/itx.webp).
- [apartment.ts](src/room/apartment.ts) lays out the rooms, doorways, collision boundaries and camera shortcuts. The [kitchen](src/room/kitchen.ts) and [bedroom and bathroom](src/room/suites.ts) have separate furnishing models.
- [scene.ts](src/room/scene.ts), [furniture.ts](src/room/furniture.ts) and [arcade.ts](src/room/arcade.ts) build the room and objects.
- [Room artwork](docs/room-art.md) documents the textures, their sources and the generation prompts.

Run `npm run typecheck`, `npm run lint` and `npm run build` before shipping. Use `npm run preview` to inspect the production build.
