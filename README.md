# What makes an LLM?

An interactive explainer that sends one short sentence through a tiny, working transformer. Swap its parts, remove steps, and see how the next word changes.

Everything is in `index.html`: no build step and no dependencies. Fonts are served from `fonts/` under the SIL Open Font License.

To run it locally:

    python3 -m http.server

then open http://localhost:8000.
