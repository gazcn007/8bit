# Carl Liu’s Night City

A walkable Three.js apartment overlooking Night City and a personal 8-bit game built with React, TypeScript and Vite.

![The arcade cabinet, travel gallery and Gadgets print beside a rainy window](docs/room.webp)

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
| Look around | Click an empty part of the room or **Click to look around**, then move the mouse. Arrow keys also work. | Drag |
| Release the mouse | Esc | — |
| Sleep | Approach the bed and press E, or click the bed | Tap the bed or the Sleep button |
| Drink whiskey | Click the bottle or glass, or press E facing the island | Tap the glass or Drink whiskey |
| Take a shower | Click the shower or tub, or press E facing the bath | Tap the shower or Take a shower |
| Jump to a room | Press M or open Menu and select a room | Tap Menu and select a room |
| Zoom in on the travel photos, Gadgets, computer or arcade | Click or aim and press E | Tap |
| Play or pause the piano | Click the piano or press E nearby | Tap the piano |
| Zoom out to the previous position | Esc or Zoom out | Zoom out |
| Return to the starting view | R or Reset view | Reset icon |
| Exit the arcade | Esc or Exit arcade | Home button |

The wide frame above the record player shows a new travel photo every 10 seconds, even when zoomed in. Reduced motion skips the crossfade. Choose **Menu → About me** for the work and education timeline. The adjacent Gadgets print opens the collection.

Turn left from the starting view and interact with either monitor, the keyboard or the open-frame PC to open Terminal. The menu also links to those pages and the game. If WebGL 2 is unavailable, the site offers the same destinations over a still skyline. The first visit starts at night with audio muted. Reduced motion skips the sleep transition.

Mouse look hides the header, footer and music controls. Press **M** to open the menu. If you were using mouse look, clicking to close a menu or zoom out resumes it. **Esc** leaves the cursor free. Click the mouse icon labeled **Click to look around** to resume. On touchscreens the controls return when you lift your finger.

![The workstation with a compact keyboard and open-frame ITX build](docs/desktop.webp)

The [front door marked 042](docs/entrance.webp) is on the wall beside the desk. The [bedroom](docs/bedroom.webp) and [bathroom](docs/bathroom.webp) are along the back wall. The [kitchen entrance](docs/kitchen-entrance.webp) is beside the piano under the Night City sign. Walk through it to reach the [sushi and whiskey island](docs/kitchen.webp). The lounge and bedroom face different parts of one continuous city panorama.

Drinking whiskey makes the room ripple and shift colors for 45 seconds. The shower clears the effect immediately and adds a brief cool tint and water droplets. Sleep or choose **Menu → Clear visual effect** to reset the view anywhere. With reduced motion enabled, the color changes are static and the view stays steady.

Choose **Menu → Bedroom** or walk through the bedroom door. Interact with the bed and choose **Sleep until morning** for [sunlit streets](docs/bedroom-morning.webp), amber lighting and light controls. Return to bed and choose **Wake up at night** to bring back the neon and rain. The browser remembers your choice.

![The lounge overlooking Night City in the morning](docs/room-morning.webp)

The sound icon plays rain and [Cyberpunk 2077](public/music/cyberpunk2077.mp3) together. Choose **Menu → Piano** or walk over to the keys and interact to switch to [Drive](public/music/drive.mp3). This turns off both background sounds. The player at the top pauses or resumes Drive. Use the sound icon again to switch back to rain and Cyberpunk 2077. The tracks load on first play. Opening the arcade pauses the room audio.

## Inside the arcade

The cabinet launches the original game at `/game`. Use the left and right arrows to run and the up arrow to jump, or use the on-screen gamepad. Hit blocks and meet characters to discover stories across four levels. The game stores your current level in the browser. When a later level is saved, the cabinet offers Continue game and Start over.

![The original portfolio game](screenshot.jpg)

## Working on the room

- [Home.tsx](src/pages/Home.tsx) connects the navigation, controls and arcade to React.
- [travelGallery.ts](src/room/travelGallery.ts) sets the photo order and timing. [timeline.ts](src/data/timeline.ts) supplies the [About me page](docs/timeline.webp).
- [controller.ts](src/room/controller.ts) handles camera movement, collisions and hit testing. [Mouse look](src/room/mouseLook.ts) uses browser pointer lock. When capture is unavailable, the arrow keys still work.
- [desktop.ts](src/room/desktop.ts) models the [60-key keyboard](docs/keyboard.webp), coiled cable, mouse and [ITX build with an RTX 5080](docs/itx.webp).
- [apartment.ts](src/room/apartment.ts) lays out the rooms, doorways, collision boundaries and camera shortcuts. The [kitchen](src/room/kitchen.ts) and [bedroom and bathroom](src/room/suites.ts) have separate furnishing models.
- [scene.ts](src/room/scene.ts), [furniture.ts](src/room/furniture.ts) and [arcade.ts](src/room/arcade.ts) build the room and objects. [Lighting](src/room/lighting.ts) controls sunlight, shadows, lamps and the artwork palette.
- [Room artwork](docs/room-art.md) documents the textures, their sources and the generation prompts.

Run `npm run typecheck`, `npm run lint` and `npm run build` before shipping. Use `npm run preview` to inspect the production build.
