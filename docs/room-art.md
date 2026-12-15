# Room artwork

The windows overlook a live 3D scene. The poster artwork uses local WebP textures. The 3D geometry, lights, glass, rain, lettering and screen effects live in [src/room](../src/room).

The cabinet preview uses [level-one.webp](../public/room/level-one.webp), a scaled copy of the first game background, together with the existing character and question block.

## Window views

[Kowloon Walled City](../src/room/kowloon/index.js) supplies the street geometry for both windows and the outdoor walk. [surfaces.ts](../src/room/surfaces.ts) places the lounge opening opposite the neon gateway and the bedroom opening across from the congee shop. Each camera projects from the visitor’s eye through the corners of its pane. Moving changes the perspective, even with reduced motion enabled. The [glass shader](../src/room/window.glsl) adds drops and refraction at night.

For browsers without WebGL 2, the fallback uses a [night](../src/assets/room/kowloon-night.webp) or [morning](../src/assets/room/kowloon-morning.webp) capture from the street renderer.

## Archived skyline artwork

The built-in image generation tool created two adjoining panoramas for each time of day. The primary view uses the supplied high-rise night scene as a reference. Each daylight edit uses the matching night view to keep the same rooftops, signs and streets in both scenes.

| View | Night | Morning |
| --- | --- | --- |
| Main skyline | [Night City](../src/assets/room/night-city-night.webp) | [Sunrise](../src/assets/room/night-city-morning.webp) |
| Side streets | [Night](../src/assets/room/night-city-side-night.webp) | [Morning](../src/assets/room/night-city-side-morning.webp) |

<details>
<summary>Night skyline</summary>

> Generate a new very wide 2.5:1 landscape panorama, 3840 x 1536 if possible. Photorealistic cinematic exterior environment texture for a walkable 3D apartment. Use the city seen outside the window in the supplied image as a mood, altitude, density, architecture and lighting reference ONLY. Render just the unobstructed outdoor city, edge to edge. No window, glass, curtain, bed, people, room, UI, clock, border, black bars or watermark anywhere.
> An extraordinarily immersive late night view from the 65th floor, high among the rooftops of a fictional, densely built Asian cyberpunk metropolis. One continuous level cylindrical panorama with straight verticals all the way across, left and right sectors equally detailed and interesting, no fisheye distortion. Layers upon layers of real, lived-in buildings, some tall towers rising past eye level close by, see down into deep dark street canyons with tiny taillights far below. Detail of roof infrastructure, antennae, red beacons, industrial pipes and air vents, midcentury concrete high rises, black steel and reflective office glass. Atmospheric petrol blue mist and distant luminous buildings. A hazy dark blue night sky at the very top quarter. Skyline fills the rest. Several distinctive vintage neon rooftop signs on metal scaffolding around the middle of the image, a warm vermilion cursive sign and a turquoise vertical pictogram in the left third, a striking red neon outline of a reclining cat on a roof in the right third. Natural small clusters of golden yellow windows, creamy white, scarlet red, jade and cyan signs amid charcoal shadows. Nighttime after a rainstorm, dark and quiet with light spilling onto wet rooftops, restrained real lens bloom, exceptionally crisp photographic detail. No purple gradient or fluorescent wash, no futuristic light strips on every building, no famous landmarks, no water or mountains, no legible place names or brand logos. The city fills the entire canvas, no foreground framing or raindrops.

</details>

<details>
<summary>Rooftop lettering</summary>

> Precise signage edit on this ultra-wide 2.5:1 panorama, keep its full width and height. Replace just the red neon Chinese lettering on the large horizontal red sign at the left above the rooftop with the text “Night City” in elegant, joined-up flowing cursive red-orange neon, spelled exactly, legible and physically mounted on its original rusted steel scaffolding. Keep the nearby green noodle bowl vertical sign, sleeping red neon cat, the buildings, lighting, textures and all the other details exactly unchanged. Retain the photograph’s detail, deep dark charcoal tones and very fine grain. No other text changes or additions, no cropping or margins.

</details>

<details>
<summary>Morning skyline</summary>

> Lighting/weather edit. Change ONLY the time of day of this photograph from night to a gorgeous sunlit clear early morning with low golden-orange sunlight raking in from the right, warm highlights on the glass towers, copper glints, luminous peach morning mist in the distance, cool slate shadows in the street canyons, pale blue sky and a few wispy apricot clouds. Bright, glowing, unmistakable daylight. All the electric lights have gone out in the buildings. The same physical signs are still there but their neon is unlit, painted red and jade tubing catching the sunlight. Beautiful tactile photographic detail in the old concrete rooftops, vents, aerials and windows. Preserve exactly the same 2.5:1 panorama dimensions, framing, perspective, composition, positions and silhouettes of every building and rooftop, and exact signage shapes and lettering including “Night City” and the sleeping cat. It must line up with the original precisely when crossfaded. No new objects, sun disk, artificial color wash, borders or added text.

</details>

<details>
<summary>Side streets at night</summary>

> Create another wide outdoor panorama at the same exact altitude and in the same style as the reference for the other side of this same city. Cinematic hyperrealistic night photography from the 65th floor, panoramic full bleed 2.5:1. A DIFFERENT VIEW. The camera has turned around, now looking down into an immense canyon of dark glass and concrete high-rise apartments, shimmering urban depth all the way to the far distance, vignettes of warm lights in apartment buildings, a few distant small red neon signs, one vertical turquoise neon hotel sign and some red tail lights way down among the towers. Match the city scale, the same atmospheric deep blue sky only in the highest 15% at the top, low charcoal storm clouds, and layers of dark city with blue atmospheric haze behind crisp photo-real towers. Some sharp intermediate towers around 1/3 and 2/3 of the panorama width. Vertical architectural lines remain straight, horizon level. Top half is distant skyscrapers, bottom half is close vertical building facades with sporadic warm windows and street depth. No text in English. No large signs, no neon art, no cats, no noodle logo, no glass or raindrops, no people, no window frame or foreground, no interior; just the outdoor city from edge to edge. No borders.

</details>

<details>
<summary>Side streets in the morning</summary>

> Change only the lighting and time of day of Image 1 to early morning. Match the sunlit atmosphere, color palette and shadows of Image 2, which is an adjacent view of the same city, with sun coming from right, warm early orange sunlight, blue shadows, peach mist in the distance, pale blue sky. Keep the camera, framing, all rooftops, streets and every building of Image 1 precisely unchanged. Keep the unlit signs, dark windows, same light as Image 2. No additional objects. No text changes. Retain ultra-wide 2.5:1 full bleed panorama format.

</details>

## Travel gallery

The wide frame uses 12 photographs from the [travel albums](../public/documents/lifestyle/photography). Edit the relative paths in [travelGallery.ts](../src/room/travelGallery.ts) to change the selection. The frame centers each photo, crops it to fit and preloads one photo ahead.

## Poster illustrations

[public/room/triptych.webp](../public/room/triptych.webp) holds three illustrations created with the built-in image generation tool. The first appears on the About me page and the second appears on the Gadgets print. The canvas texture in [textures.ts](../src/room/textures.ts) adds the Gadgets label and caption.

<details>
<summary>Generation prompt</summary>

> Use case: illustration-story. A WIDE LANDSCAPE 2:1 graphic art texture atlas, three EQUAL SIZE panels edge to edge with no spacing. A triptych of THREE DIFFERENT extremely beautiful vintage 1990s Japanese cyberpunk anime illustrations, as a matching set of screen printed graphic prints, full bleed. Each panel has portrait 2:3 proportions. Flat front view, artwork only, no mockup. ABSOLUTELY NO TYPOGRAPHY NO LETTERING NO WORDS NO TEXT NO BORDERS, edge to edge. Bold sophisticated Japanese graphic design, black ink line art, punchy limited bright colors, subtle halftone texture, clean shapes, dark navy shadows, a graphic sun or circle in background, dramatic composition. Large iconic silhouettes. Left third of the canvas: vibrant persimmon red / peach sunset with ivory colored sun, a cool young male cyberpunk engineer with black messy hair seen from the back in a futuristic high collar detailed white and black techwear jacket, gazing over a futuristic skyline. Center third: saturated bright turquoise mint background with cream circle, a striking powerful detailed old-school handheld video game console floating tilted 30 degrees with coiled wire and a black plus D-pad, two round red buttons, dark green pixel screen, ivory casing, intricate technical detail and ink shading, small stars. Right third: very saturated ultraviolet and pink background, super cool close up side profile of a silver retro cybernetic robot helmet with black visor and glowing pink stripe and lots of wires, facing left. Each panel has completely different vivid dominant color, crisp edges between them at exactly one third and two thirds. Ultra stylish professional silk screen prints, visually simple and readable like album covers. No text please.

</details>
