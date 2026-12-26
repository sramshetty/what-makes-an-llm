# What makes an LLM?

An interactive explainer that sends one short sentence through a tiny, working transformer. Swap its parts, remove steps, and see how the next word changes.

No build step and no dependencies: open `index.html` in a browser.

## Where to edit

| To change | Open |
| --- | --- |
| Title, intro, footer links | `index.html` |
| Text beside the diagram, option hints, analogies | `js/text.js` |
| Text in the pop-ups | `js/modules.js` |
| Papers | `js/papers.js` |
| Colors | the variables at the top of `css/page.css` |
| The diagram | `js/diagram.js` |
| The animation for each step | `STEP_ANIMATIONS` in `js/step-panel.js` |
| The animations in the pop-ups | `js/popup-demos.js` |
| The exported PyTorch code | `js/export-pytorch.js` |
| The tiny model and its training | `js/toy-model.js` |
| What is selected, saving, redrawing | `js/app.js` |
| Clicks and keys | `js/events.js` |

`js/pretrained.js` holds the trained weights for the four starting designs. If you change the tiny model's math or training, those weights need training again.

The scripts share their names with each other, so the order of the `<script>` tags in `index.html` matters.

Fonts are in `fonts/` under the SIL Open Font License.
