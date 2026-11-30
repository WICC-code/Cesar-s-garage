# Cesar's Garage

An isometric 3D shop game for automotive mechanics students in Quebec (DEP 5298 / DVS 5798), built at the West Island Career Centre.

Students play the newest hire at Cesar's Garage. Cars keep rolling in, and each one comes with a work order: multiple-choice questions, tool picks, spec-sheet lookups, instrument-reading minigames and safety procedures. Cesar calls everyone "Bonhomme" and keeps telling them to tuck in their shirt. Skip a safety step and something comically bad happens: the car slides off the lift, the radiator cap turns into a geyser, the bay fills with exhaust, or the battery shorts out.

The cars are fictional. The rules, procedures and spec values are meant to be real, and teachers review them using the question bank in `docs/`.

## Running it

The whole game is one file, `index.html`. Open it in a browser, or serve the folder with any static host (GitHub Pages works: Settings → Pages → deploy from the `main` branch, root folder).

It loads two things from the internet: three.js r128 from cdnjs and the fonts from Google Fonts. Without a connection the 3D view won't start.

## What's in the game

- **Free play:** five cars. The winter-tire job always comes first, followed by three random work orders and one gag car (the doorless Rancho or Andrew's electric car).
- **Module focus:** up to six cars that drill a single module: Health & safety, Tires & wheels, Brakes, Cooling, Electrical, Engine & diagnostics, Preventive maintenance, Steering & suspension, or Measuring instruments.
- **Minigames:** reading an outside micrometer, dial indicator, refractometer and tire pressure gauge; setting a torque wrench and a multimeter; using a feeler gauge; and pressure-testing a cooling system. Readings are random on every attempt.
- **Test mode:** a link at the bottom of the new-hire screen, or add `#test` to the URL. It jumps straight to any task by ID, for checking content.
- **Bonus race:** after a completed shift, a 35-second drive home along Rue Sherbrooke, dodging orange cones and potholes and collecting bagels.

## Repository layout

| Path | What it is |
| --- | --- |
| `index.html` | The game: markup, styles, data and code in one file |
| `docs/Cesars-Garage-Question-Bank.docx` | Every work order, spec sheet and task with its answer, for teacher review |
| `tools/build-question-bank.js` | Rebuilds the question bank from the data in `index.html` |

### Inside `index.html`

The script is divided by comment markers such as `/* ================= DATA ================= */`. Content lives in the **DATA** section:

| Constant | Holds |
| --- | --- |
| `THEMES` | Module names |
| `CARS` | Fictional vehicles and their spec sheets |
| `TOOLS` | Tool-wall icons and names |
| `PROCS` | Safety procedures: steps, traps and the incident each trap triggers |
| `ORDERS`, `NEW_ORDERS`, `EXTRA_ORDERS` | Work orders and their tasks |
| `GAG`, `ANDREW` | The two gag cars |
| `DEFECTS`, `DECOYS` | The Rancho walk-around |
| `LINES` | Cesar's lines |
| `HOT_INFO` | Clickable shop items (eyewash, SDS binder, extinguisher and so on) |

Further down are the instrument minigames (`MINI`), the shift builder (`buildShift`, `moduleOrders`), test mode (`renderTestList`, `startTest`) and the race (`RACE`).

## Adding a work order

1. If the scenario needs a new vehicle, add it to `CARS`. Keep the make and model fictional, and use realistic specs.
2. Append the work order to the **end** of `EXTRA_ORDERS`. IDs (WO01, WO02-T3 and so on) are assigned by position, so inserting anywhere else renumbers every later ID and breaks the link to teachers' reviewed copies of the question bank.
3. Each task needs a `type` (`mcq`, `spec`, `tool`, `find`, `order`, `lug`, `proc`, `inspect` or `mini`), a `theme` (a key from `THEMES`), a `label`, the line Cesar says (`say`), and the question content. For `mcq`, the **first option is the correct one**; the game shuffles them.
4. If the car has to be in the air but you don't want a lift-procedure task, set `autoLift: true` on the work order.
5. Rebuild the question bank (below) and check the new task in test mode.

## Rebuilding the question bank

```bash
npm install
npm run question-bank
```

This writes `docs/Cesars-Garage-Question-Bank.docx`, with every task's ID, correct answer, wrong options, explanation and a teacher-review box.

## Content conventions

- **Cars:** fictional makes and models only, no real brands, logos or badges. Spec values should match what a real vehicle in that class would have.
- **Cesar:** a tall, lanky shop owner with silver hair and no facial hair. He calls every player "Bonhomme" and tells them to tuck in their shirt.
- **Uniform:** players can choose their look, but always wear a grey long-sleeved button-up shirt, grey pants, steel-toe boots and safety glasses.
- **Explanations:** say why the answer is right in one to three plain sentences. When a value depends on the manufacturer, say so.

## Not built yet

Teachers have asked for per-class results so formative data shows who needs help in which module. That needs sign-in, a database and the board's privacy sign-off (under Quebec's Law 25, a privacy impact assessment for a new information system and for storage outside Quebec). Nothing in this repository collects or stores student data.
