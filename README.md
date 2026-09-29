# SEMAPHORE

`SEMAPHORE` is a browser-only webcam prototype: body landmarks are normalized locally and directional poses become short mission messages.

## Alphabet status

The current build uses a **Directional Demo Alphabet**, not a complete historical semaphore table. The open reference confirms the contemporary semaphore model uses two arms in eight directions, but the six pairs in `src/recognition/letterMapper.ts` are intentionally project-defined demo mappings and are marked `verified: false` until the M2/M4 camera measurements are completed.

Pairs are ordered as `(left arm sector, right arm sector)` from the signalperson's perspective. Recognition uses the project convention `0° = UP`, clockwise, after the single mirror transform. REST, DELETE WAVE, and SEND HOLD are product service actions, not historical semaphore letters.

Reference checked for the eight-direction model and character list: The Scout Association, https://prod-cms.scouts.org.uk/media/5508/generic-resources-semaphore-signals.pdf

Video frames and pose processing stay on the device; no camera data is uploaded or stored.
