# Notes for working on Cesar's Garage

- The game is the single file `index.html`. Keep it self-contained: no build step, no extra files at runtime. The only external loads are three.js r128 from cdnjs and Google Fonts.
- All content lives in the DATA section of the script (`const THEMES=` through the AUDIO marker). `tools/build-question-bank.js` reads that range, so keep the data free of references to code defined later.
- Task IDs are positional (`ALL_ORDERS = ORDERS + NEW_ORDERS + [GAG, ANDREW] + EXTRA_ORDERS`). Only append new work orders to the end of `EXTRA_ORDERS`; never insert or reorder, or teachers' reviewed IDs break.
- For `mcq` and `spec` tasks, `options[0]` is the correct answer; the game shuffles them.
- Vehicles stay fictional (no real makes, models, logos or badges), but spec values and procedures must be realistic and correct for Quebec. Cite a source in the commit or PR when adding technical content.
- After changing content, run `npm run question-bank` and commit the regenerated `docs/Cesars-Garage-Question-Bank.docx` in the same change.
- Check changes in test mode (`index.html#test`), which jumps straight to any task.
- Cesar: tall, lanky, silver hair, no facial hair, calls everyone "Bonhomme", nags about tucking in shirts. The player's uniform is fixed (grey button-up, grey pants, steel-toe boots, safety glasses).
- No student data is collected. A results database would need the school board's privacy review (Quebec Law 25) before any real student data goes in.
