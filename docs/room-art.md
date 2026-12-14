# Room artwork

The window views and poster artwork are local WebP textures. The 3D geometry, lights, glass, rain, lettering and screen effects live in [src/room](../src/room).

The four smaller `level-*.webp` images are scaled copies of the original game backgrounds in [src/assets/backgrounds](../src/assets/backgrounds). The cabinet preview reuses the existing character and question block.

## Window views

The built-in image generation tool created both window views. The [living room](room.webp) uses [Hong Kong at night](../src/assets/room/hong-kong-neon.webp), based on the supplied skyline photograph. The [bedroom](bedroom.webp) looks out on a [mountain village](../src/assets/room/mountain-neon.webp) based on the supplied hillside reference and a first landscape study.

The [rain shader](../src/room/window.glsl) refracts each view through moving droplets. The windows share a clock and have independent materials and framing in [surfaces.ts](../src/room/surfaces.ts). Vite fingerprints the two WebP assets at build time.

<details>
<summary>Living room generation prompt</summary>

> Edit the supplied Hong Kong photograph into a stunning CYBERPUNK neon night Hong Kong. Preserve the original photo's specific Hong Kong composition, exact elevated viewpoint, real architecture, tower positions and silhouettes, the curved roof of the convention centre, the harbour opening on the RIGHT, the layers of dense buildings to the LEFT, the small ferris wheel, and the dark mountain shape behind. Retain the open band of dramatic clouds over the skyline but turn the pink sunset into deep violet midnight with a narrow fiery pink afterglow and teal-blue haze on the ridges. The skyline should be immediately recognizable as this Hong Kong photo rendered anew in a neon-lit near future, after a tropical downpour.
> Strong, unmistakably cyberpunk mood. Luminous streaks of intense electric cyan and hot fuchsia architectural lighting run up the sides of several of the real glass towers; the tall rounded IFC tower has a cyan glowing crown, its bottom lights reflected down into the water. One or two prominent vertical magenta traditional Chinese neon signs on buildings in the middle-left, a few bright turquoise advertising panels, jewel-like amber apartment windows mixed with deep midnight shadows, pink and turquoise waterfront lights, winding red traffic trails, a couple of ferries, vibrant elongated cyan, cobalt and pink reflections on the wet harbour. Physically plausible light, glows, analog film atmosphere, finely resolved cinematic photographic detail, very high contrast with rich dark levels. Clearly different from a simple color filter. Keep it grounded in Hong Kong. No fictional megatowers or spaceships. No frame, no interior, no foreground glass or raindrops, no superimposed text, no watermark, no margin. Full bleed wide landscape 3:2.

</details>

<details>
<summary>Bedroom generation prompt</summary>

> Produce a cinematic 3:2 WIDE LANDSCAPE night photograph, a dramatic cyberpunk mountain village after rain, far away from the city. The first image is your landscape and mountain composition guide, the second portrait image is the guide to densely stepped, intimate hillside houses, grey tile roofs, stone walls and stairs. Keep the large craggy mountains, forest-filled valley, layered mist in the upper half and glowing windows in traditional southern Chinese tiled houses in the lower half of Image 1. Transform the mood into a spectacular and richly detailed nocturnal cyberpunk hideaway. Bring the dwellings a little closer and denser, terraced up the slopes, as in Image 2. Keep the village at the bottom of the composition. The main street is a flight of worn wet stone steps zig-zagging uphill between wooden hillside teahouses. Balconies with clusters of glowing red paper lanterns. Beautiful, clearly visible cyan and neon pink vertical Chinese shop signs attached to the facades to left and right, thin cyan strip lights under some traditional eaves, a red neon noodle bowl pictogram, glistening wet roofs and steps reflecting magenta, dark fur trees, weathered cables strung between the houses. Soft amber windows in deep shadows. Blue and pink light reflected on mist around dark forested slopes, with a sliver of fuchsia along the horizon above the valley. Rich electric cobalt blue night sky, very moody neon pink, magenta and cyan contrast. Quiet, lush and romantic. Grounded photographic, incredibly rich texture, a real village made cyberpunk. Retain beautiful dramatic mountain silhouettes, clearly visible beyond village even in a small window crop. Avoid skyscrapers, city skyline, river, large bodies of water, spaceships, crowds, floating UI. No frame, no room interior, no foreground glass, no visible raindrops or rain overlay, no watermark or title. Edge to edge wide 3:2 landscape.

</details>

<details>
<summary>Initial landscape study prompt</summary>

> Generate a wide 3:2 landscape photograph as a full-bleed distant outdoor view for a 3D bedroom window. The supplied portrait reference shows the exact kind of intimate hillside houses, tiled roofs and warm window light desired. Imagine stepping much farther back across the valley from this hillside so that you can see the mountains and evening sky beyond. Keep the character, materials and scale of these houses while composing a new quiet mountain view in landscape format.
>
> Top 45 percent: beautifully layered, steep, forested mountains, a dramatic craggy ridgeline rising high at the left, a second bluish ridge on the right with a mist-filled valley sweeping diagonally down between them. Clearly visible mountain silhouettes and drifting wisps of fog against a luminous, softly clouded indigo blue-hour sky with the last faint traces of soft pink at the horizon. Bottom 55 percent: a lush green wooded slope with a small group of traditional, lived-in southern Chinese hillside houses, irregularly terraced over the hill, with clay brick or plaster facades, dark grey gabled tile roofs, timber balconies, stone paths and steps, pools of cozy golden light glowing from windows and under the eaves, a few more tiny lights climbing the slopes in the misty middle distance. The cluster of the nearest houses should be quite clear and large at lower left and right with tree canopies between them. A calm view after rain. Dusk, deep petrol blues, realistic forest green and warm ivory lights. Naturalistic cinematic photography with authentic, finely resolved architectural detail. Real photograph, quiet and romantic.
>
> Only the outdoor scene edge to edge. No city skyline or skyscrapers, no harbour, no river or lake, no futuristic elements, no neon signs, no crowds, no text or watermarks. No interior, no window borders or frames, no glass, no visible raindrops, no overlays. Rain is rendered separately in the 3D scene.

</details>

## Poster illustrations

[public/room/triptych.webp](../public/room/triptych.webp) holds three illustrations created with the built-in image generation tool. The first frames the timeline and the second appears on the Gadgets print. The canvas textures in [textures.ts](../src/room/textures.ts) add the labels and captions independently of the artwork.

<details>
<summary>Generation prompt</summary>

> Use case: illustration-story. A WIDE LANDSCAPE 2:1 graphic art texture atlas, three EQUAL SIZE panels edge to edge with no spacing. A triptych of THREE DIFFERENT extremely beautiful vintage 1990s Japanese cyberpunk anime illustrations, as a matching set of screen printed graphic prints, full bleed. Each panel has portrait 2:3 proportions. Flat front view, artwork only, no mockup. ABSOLUTELY NO TYPOGRAPHY NO LETTERING NO WORDS NO TEXT NO BORDERS, edge to edge. Bold sophisticated Japanese graphic design, black ink line art, punchy limited bright colors, subtle halftone texture, clean shapes, dark navy shadows, a graphic sun or circle in background, dramatic composition. Large iconic silhouettes. Left third of the canvas: vibrant persimmon red / peach sunset with ivory colored sun, a cool young male cyberpunk engineer with black messy hair seen from the back in a futuristic high collar detailed white and black techwear jacket, gazing over a futuristic skyline. Center third: saturated bright turquoise mint background with cream circle, a striking powerful detailed old-school handheld video game console floating tilted 30 degrees with coiled wire and a black plus D-pad, two round red buttons, dark green pixel screen, ivory casing, intricate technical detail and ink shading, small stars. Right third: very saturated ultraviolet and pink background, super cool close up side profile of a silver retro cybernetic robot helmet with black visor and glowing pink stripe and lots of wires, facing left. Each panel has completely different vivid dominant color, crisp edges between them at exactly one third and two thirds. Ultra stylish professional silk screen prints, visually simple and readable like album covers. No text please.

</details>
