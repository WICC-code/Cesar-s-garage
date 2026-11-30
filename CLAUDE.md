# Notes for working on Cesar's Garage

- The game is the single file `index.html`. Keep it self-contained: no build step, no extra files at runtime. The only external loads are three.js r128 from cdnjs and Google Fonts. GLTFLoader is inlined, and the Kenney CC0 models live as base64 GLB in `<script id="kenney-data">`; keep new models there rather than as separate files, and add them through `tools/kenney/build.py`.
- It is a roguelite racer: five races, with garage pit stops between them where first-try-correct tasks earn car parts. The garage tasks are the educational core, so racing changes must never make the garage optional.
- All content lives in the DATA section of the script (`const THEMES=` through the AUDIO marker): tasks, customer cars, chassis, parts, circuits. `tools/build-question-bank.js` evaluates that range in a sandbox, so it must stay plain data with no references to code or `THREE` defined later.
- Task IDs are positional (`ALL_ORDERS = ORDERS + NEW_ORDERS + [GAG, ANDREW] + EXTRA_ORDERS`). Only append new work orders to the end of `EXTRA_ORDERS`; never insert or reorder, or teachers' reviewed IDs break.
- For `mcq` and `spec` tasks, `options[0]` is the correct answer; the game shuffles them.
- Vehicles stay fictional (no real makes, models, logos or badges), but spec values and procedures must be realistic and correct for Quebec. Cite a source in the commit or PR when adding technical content. Real Quebec landmarks are fine as scenery; mascots and trademarked characters are not.
- Circuits: closed control-point loops smoothed with a centripetal Catmull-Rom curve. Keep non-adjacent stretches at least `2 × (half + 7) + 6` units apart and check landmark positions clear the road; trial targets come from `refLapTime`, a simulated AI lap.
- Don't name a local variable `C` or `B` in race code: those are the cylinder and box helpers.
- After changing content, run `npm run question-bank` and commit the regenerated `docs/Cesars-Garage-Question-Bank.docx` in the same change.
- Check changes in test mode (`index.html#test`), which jumps to any task or circuit.
- Cesar: tall, lanky, silver hair, no facial hair, calls everyone "Bonhomme", nags about tucking in shirts. The mechanic's uniform is fixed (grey button-up, grey pants, steel-toe boots, safety glasses).
- No student data is collected. A results database would need the school board's privacy review (Quebec Law 25) before any real student data goes in.
- Race visuals: `LOOK_HI` holds each circuit look's sky, light, ground, barrier style and buildings; `sceneryHi` places kit props; `hiConvert` turns older Lambert props into sRGB-correct materials. Instanced kit props built during a race are chunked and culled (`CULL`, `hiCull`), so keep using `kitInst` for anything placed in bulk.
