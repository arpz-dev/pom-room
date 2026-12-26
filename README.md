# Pom's Room

A cozy 3D virtual pet that lives in a little isometric house, built with [Three.js](https://threejs.org/). Think Tamagotchi meets a dollhouse: Pom follows a daily routine by the clock around its bedroom, living room, kitchen and bathroom, needs feeding, playing, baths and naps, gets better at things the more it practises, and you can dress it up and redecorate the whole house.

The interface is in Spanish.

## Features

**A pet that needs you**
- Four needs that drop in real time, even while the page is closed: food, fun, energy and cleanliness.
- Care actions: feed, play ball, bath, sleep / wake up, and cuddles. You can also pet Pom by dragging over it, and hearts float up.
- Moods and facial expressions (happy, sad, sleepy, yawning). Pom complains when neglected, and flies show up if it gets dirty.
- Levels go up the more you care for it, and it keeps track of its age in days.

**A house with four rooms**
- Bedroom, living room, kitchen and bathroom, joined by doorways. Pom walks from room to room on its own, and the camera follows it.
- The walls in front of the room you're looking at drop down, dollhouse style. Tabs above the view jump to any room or show the whole house.
- Each room has its own furniture, wall colour and floor. Pom cooks on a stool at the hob, eats at the dining table, plays video games on the TV (the screen really shows the game), reads in the armchair and takes bubble baths in the tub.

**Skills that grow with practice**
- Cooking, reading, video games, studying and sport, from level 1 to 10.
- Practise from the **Habilidades** panel, or tap the hob, the TV or the bathtub. Pom also learns a little on its own when its routine has it cooking, reading or working.
- Higher levels pay off: better dishes and more food, more fun from reading and games, more affection from studying, less tiredness from sport.

**A character you design**
- Pom is modelled in code with real shell fur (18 layers of strands that sway gently), so every change rebuilds it live.
- Name, fur colour, pattern, ears, eyes, eye colour, accessory (Santa hat, beanie, bow, flower, glasses, scarf), fur length, body shape, cheeks and tail. There's a random button too.

**A wardrobe**
- Clothes: t-shirt, sweater, hoodie, pyjamas, raincoat, dress and overalls, in any colour, plain or with stripes, polka dots or gingham.
- Pom walks to the wardrobe and its doors swing open while you choose.
- Optional auto-dress: pyjamas at bedtime, a sweater when it's cold, a t-shirt when it's hot.

**A house you decorate**
- Move furniture by dragging it, and rotate it with the orange handle, the buttons or the slider. You can also recolour, duplicate and remove pieces.
- Add from a catalogue: bed, desk, wardrobe, TV and console, kitchen counter with hob, fridge, dining table, bathtub, washbasin with mirror, sofa, armchair, beanbag, coffee table, side table, bookshelf, record player cabinet, floor lamp, plant, cactus, Christmas tree and rugs.
- Wall colour, plus a plain, wood or tile floor in any colour, for each room.
- Pom finds its way around your furniture with A* pathfinding. If you move the sofa it's sitting on, it moves with it, and if you remove something, it finds another place to do that activity.

**Time, place and weather**
- It follows the real time by default. You can scrub to any hour, and time keeps flowing from there at 1×, 60× or 600×.
- Pick your city or country from a built-in list of about 70 places. The clock then uses that place's time zone, and sunrise and sunset are calculated for its latitude and today's date.
- Weather shows outside the window: rain, thunderstorms with lightning, snow on the ground, fog, clouds and seasonal trees. Lighting changes with it.
- The automatic weather is the typical weather for that place and season, not a live forecast, because the page works fully offline. You can also set the weather by hand.
- Customisable page background: automatic, follows the sky, solid colours, gradients or any colour. Text contrast adapts.

**Settings menu** (gear icon)
- Install as an app, light / dark / automatic theme, music, fullscreen, and a shortcut to the place, weather and background panel.
- Save a backup of your pet and room to a file and load it on another device or browser, or start over.

**Extras**
- A lo-fi music loop on the record player. Tap the lamp, laptop, plant or clock for small reactions.

Everything (your pet, its look and skills, the house and your settings) is saved in your browser's `localStorage`. Nothing is sent anywhere.

## Play it

**[Open Pom's Room](https://arpz-dev.github.io/pom-room/)** (GitHub Pages).

### Install it as a desktop app

Pom's Room is an installable web app (PWA). In Chrome, Edge or another Chromium browser, open the **settings** menu (gear icon, top right) and choose **Instalar app**, or use the install icon in the address bar. It then opens in its own window, gets a desktop and Start menu or Dock icon, and keeps working offline after the first visit.

- **Safari on Mac:** File → Add to Dock.
- **iPhone / iPad:** Share → Add to Home Screen.
- **Android:** browser menu → Install app.

## Run it locally

It's a single static page with no build step and no install. It loads Three.js from a CDN.

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Project layout

`index.html` is the complete app. It's generated from the parts in `src/` by concatenating them in order:

| File | What it holds |
| --- | --- |
| `src/top.html` | Page markup, styles, and the start of the module script |
| `src/room.js` | Renderer, camera, materials, the house (rooms, cut-away walls, doorways, windows), lights |
| `src/furn.js` | Furniture catalogue, saved layout, floor textures, walk grid, A* pathfinding, activity spots |
| `src/env.js` | Places, local time, sunrise and sunset, the weather model, rain, fog and leaves, page background |
| `src/pom.js` | The creature: fur shader, body parts, faces, accessories, clothes, particles, care props |
| `src/main1.js` | Daily schedule, saved pet stats, skills, care actions, character controller, poses and expressions |
| `src/lightaudio.js` | Lighting by time of day and weather, the music loop |
| `src/main2.js` | Speech bubble, picking and petting, camera modes, toolbar, customiser, HUD, main loop |
| `src/decor.js` | Decorating mode: select, drag, rotate, recolour, add and remove furniture |
| `src/wardenv.js` | Wardrobe panel, and the place, weather and background panel |
| `src/settings.js` | Settings menu: install, theme, music, fullscreen, backup and reset |
| `src/house.js` | Room tabs, TV screens, cooking steam, skills panel |
| `src/end.html` | Closes the script and the page |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable app: name and icons, and the offline cache |

After editing anything in `src/`, rebuild:

```bash
./build.sh
```

## Controls

- **Drag on empty space** to orbit, **scroll or pinch** to zoom, **right-drag** to pan.
- **Drag over Pom** to pet it, and **tap it** to say hi.
- **Decorate mode:** drag a piece to move it and drag the orange knob to rotate it. On a keyboard, `Q`/`E` rotate, the arrow keys nudge, `Delete` removes the piece, and `Shift` gives fine steps.
- **Esc** closes panels.
