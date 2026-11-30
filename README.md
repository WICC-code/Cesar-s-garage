# Cesar's Garage: Grand Prix du Québec

A roguelite racing game for automotive mechanics students in Quebec (DEP 5298 / DVS 5798), built at the West Island Career Centre.

Students race five circuits themed after Montréal and Québec. Between races they pull into Cesar's garage and work his shop. Every job they get right on the first try earns a part for their race car, chosen from three. Get one wrong and Cesar explains the answer, but no part. The racing is the reward, and the garage is where the learning happens.

The cars, rivals and spec sheets are fictional. The rules, procedures and spec values are meant to be real, and teachers review them in the question bank in `docs/`.

## Running it

The whole game is one file, `index.html`. Open it in a browser, or serve the folder with any static host (GitHub Pages works: Settings → Pages → deploy from the `main` branch, root folder).

It loads two things from the internet: three.js r128 from cdnjs and fonts from Google Fonts. Without a connection the 3D view won't start. The GLTF loader and the 3D models are inside the file (about 2.7 MB in all).

## How a run works

1. **Practice pool.** Pick "Everything" or one module: Health & safety, Tires & wheels, Brakes, Cooling, Electrical, Engine & diagnostics, Preventive maintenance, Steering & suspension, or Measuring instruments.
2. **Build the car.** Five chassis with different acceleration, top speed, cornering and toughness, plus paint, number and stripe. Then choose the mechanic's look; the shop uniform is fixed.
3. **Race.** Angled top-down arcade racing, one lap per circuit. A race means finishing in the top 3 of 5. A time trial means beating a target time.
4. **Pit stop.** The car drives into Cesar's garage and a customer car rolls onto the lift. Up to three jobs: multiple choice, tool picks, spec-sheet lookups, instrument minigames and safety procedures. Each one right on the first try gives a pick of three parts.
5. **Choose the next circuit** from two options, each with a race type and sometimes a condition: Première neige, Saison des cônes, Nids-de-poule or Verglas.
6. **The finale** is Vieux-Québec. Failing a race ends the run (unless you have Cesar's tow truck), and so do three safety incidents in the garage.

Controls: arrows or WASD to drive, Space for nitro, Esc to pause. On touch screens, the on-screen buttons steer and the car accelerates on its own.

### Circuits

| Circuit | Look | Hazards |
| --- | --- | --- |
| Circuit Île Notre-Dame | Biosphère, rowing basin, the "Bienvenue au Québec" wall | None. The first race is always here |
| Vieux-Montréal | Cobblestones, Notre-Dame basilica, clock tower | Calèches, potholes, lower grip |
| Mont-Royal | Switchbacks, the cross, fall colours | Potholes |
| Stade olympique | Leaning tower, triplexes | Lots of potholes |
| Laurentides | Snowy forest, ski hill, frozen lake | Ice, snowdrifts, a moose |
| Vieux-Québec | Château, ramparts, Porte Saint-Louis | Snowdrifts. Always the finale |

### Parts

There are 22 parts: engine and chassis upgrades that change the four stats, plus parts that change the world, such as 3PMSF winter tires, a snowplow blade, a pothole patch kit, an orange cone pass, nitrous, slipstream, fuzzy dice (four choices instead of three) and Cesar's tow truck (one retry). They are common, rare or legendary.

## Test mode

There is a link at the bottom of the title screen, or add `#test` to the URL. It jumps straight to any garage task by ID (the IDs match the question bank), drives any circuit as a race or time trial under any condition, and previews the reward cards. In test mode the shirt stays tucked in and safety incidents never end anything.

## Repository layout

| Path | What it is |
| --- | --- |
| `index.html` | The game: markup, styles, data and code in one file |
| `docs/Cesars-Garage-Question-Bank.docx` | Every work order, spec sheet and task with its answer, for teacher review |
| `tools/build-question-bank.js` | Rebuilds the question bank from the data in `index.html` |
| `tools/kenney/` | Repacks Kenney models into the `kenney-data` block |

### Inside `index.html`

The script is divided by comment markers such as `/* ================= DATA ================= */`. All content lives in the **DATA** section:

| Constant | Holds |
| --- | --- |
| `THEMES`, `MODULES` | Module names and descriptions |
| `CARS` | Fictional customer vehicles and their spec sheets |
| `ORDERS`, `NEW_ORDERS`, `EXTRA_ORDERS`, `GAG`, `ANDREW` | Work orders and their tasks |
| `PROCS`, `TOOLS`, `HOT_INFO`, `DEFECTS`, `DECOYS`, `LINES` | Safety procedures, tool wall, shop items, the Rancho walk-around, Cesar's lines |
| `CHASSIS`, `PAINTS`, `UPGRADES`, `RARITY` | Race cars and parts |
| `CIRCUITS`, `MIDDLE_CIRCUITS`, `CONDITIONS`, `RIVALS` | Tracks, conditions and AI rivals |

Further down: the garage scene, tasks and instrument minigames (`MINI`), the run loop (`RUN`, `buildVisits`, `showMap`, `startPit`, `offerReward`, `endRun`), test mode, and the race engine (`R`, `buildRace`, `stepCar`, `aiInput`, `LANDMARKS`).

## Adding content

**A garage work order:** append it to the **end** of `EXTRA_ORDERS`. IDs (WO01, WO02-T3…) are assigned by position, so inserting anywhere else renumbers every later ID and breaks the link to teachers' reviewed copies of the question bank. For `mcq` and `spec` tasks the **first option is the correct one**; the game shuffles them. Set `autoLift: true` if the car must be in the air without a lift-procedure task. Then rebuild the question bank and check the task in test mode.

**A part:** add it to `UPGRADES` with `mods` (stat changes), or a `flag` the race engine checks (see `stepCar`, `walls` and the hazard code in `updateRace`).

**A circuit:** add it to `CIRCUITS` with a closed loop of control points (`pts`, or a `gen` formula), a `look`, a surface and hazard counts. Add it to `MIDDLE_CIRCUITS` to put it in the rotation. Stretches of road must stay at least `2 × (half + 7) + 6` units apart, or barriers overlap the road.

## Rebuilding the question bank

```bash
npm install
npm run question-bank
```

## Content conventions

- **Cars:** fictional makes and models only, no real brands, logos or badges. Spec values should match what a real vehicle in that class would have.
- **Places:** real Quebec landmarks are fine as scenery. Don't use mascots or trademarked characters.
- **Cesar:** a tall, lanky shop owner with silver hair and no facial hair. He calls everyone "Bonhomme" and tells them to tuck in their shirt.
- **Uniform:** the mechanic's look is customizable, but they always wear a grey long-sleeved button-up shirt, grey pants, steel-toe boots and safety glasses.

## Graphics

Races are drawn by a separate renderer with soft shadows, filmic tone mapping and a chase camera that pulls back with speed. The models are Kenney's low-poly kits, all CC0 (credit to Kenney, www.kenney.nl):

| Kit | Used for |
| --- | --- |
| [Car Kit](https://kenney.nl/assets/car-kit) | The five chassis, the rivals, cones. Paint is applied by recolouring the body's swatch in the kit texture |
| [City Kit Commercial](https://kenney.nl/assets/city-kit-commercial) | Street walls in Vieux-Montréal and around the Stade, the downtown skyline |
| [City Kit Suburban](https://kenney.nl/assets/city-kit-suburban) | Vieux-Québec's green-roofed houses, street trees |
| [City Kit Roads](https://kenney.nl/assets/city-kit-roads) | Street lights |
| [Starter Kit Racing](https://github.com/KenneyNL/Starter-Kit-Racing), [Starter Kit City Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder) | Finish arch, forests and paddock tents on Île Notre-Dame |

Track surfaces, curbs, barriers and the landmarks (Biosphère, basilica, the cross, the Olympic Stadium, the ski hill, the Château and Porte Saint-Louis) are built in code. Buildings on the side of the road nearest the camera are kept low so they never hide the cars.

The models live in `index.html` as base64 GLB in the `kenney-data` script block. To add or change models, edit the list in `tools/kenney/build.py` and run it against the unzipped kits (it needs Python with numpy and Pillow); the header of that file explains the steps.

The garage scene itself still uses the original renderer. The car builder and the pit stop show the Car Kit car.

## Not built yet

Teachers have asked for per-class results so formative data shows who needs help in which module. That needs sign-in, a database and the board's privacy sign-off (under Quebec's Law 25, a privacy impact assessment for a new information system and for storage outside Quebec). Nothing in this repository collects or stores student data; scores stay in the browser.
