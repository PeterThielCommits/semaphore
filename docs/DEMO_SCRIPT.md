# Demo Script

## 60 Seconds

Use a laptop in landscape orientation with the upper body and both wrists visible. Keep the browser sound optional; every important state is visible on screen.

1. **0-10s, hook:** Open `https://semaphore-green.vercel.app` and say: “Your body is the keyboard. We send a short message without touching the keyboard.” Start the mission and allow the camera.
2. **10-20s, calibration and target:** Complete the short framing step. Point out the live skeleton and the ghost target pose. Explain that MediaPipe supplies landmarks, while our code measures normalized arm geometry.
3. **20-35s, actions:** Hold the target pose until the first letter locks, return to REST, then complete another letter. Demonstrate the distinct service actions: REST re-arms, DELETE is a wave, and SEND is a still hold.
4. **35-45s, deliberate error:** For the next target, bend the indicated elbow or use the wrong arm direction. Keep the wrong pose long enough for Error Mode to appear.
5. **45-55s, correction:** Read the measured correction aloud, fix that one condition, and hold steady. The hint should clear and the target should lock.
6. **55-60s+, result:** Complete SEND and show the message/result panel with the local score and session summary. Close with: “Мы не просто распознаём позу — мы понимаем, почему она не подходит, и учим человека исправить её.”

If a camera or model fails, use the visible retry state instead of claiming recognition. Do not use the debug sandbox as production evidence.

## 3 Minutes

1. **0:00-0:15, problem and hook:** Introduce silent hands-free input and the “body is the keyboard” concept.
2. **0:15-0:30, live recognition:** Start the HTTPS app, allow the camera, show calibration, skeleton, and target overlay. State that video stays on the device.
3. **0:30-1:20, interaction:** Demonstrate two letter poses and the three service actions: REST re-arm, DELETE wave, and SEND hold. Mention that recognition uses our normalization, eight sectors, circular smoothing, hysteresis, and hold timing.
4. **1:20-1:55, Error Mode:** Intentionally bend an elbow, turn the torso, or point at the wrong angle. Show that the app names one measured problem rather than displaying a generic “not recognized” message.
5. **1:55-2:25, correction:** Follow the direction in the hint, hold the corrected pose, and complete the attempt. Emphasize the sequence: wrong movement -> specific error -> correction -> success.
6. **2:25-2:45, result and progress:** Trigger SEND, show the result, score, streak, and local progress record. Mention that no accuracy percentage is claimed without camera measurements.
7. **2:45-3:00, technical close:** Explain the pipeline: landmarks -> our normalization -> geometry/sectors -> state machine -> Error Analyzer -> one correction. Mention the README, tests, local model/WASM assets, and honest unverified camera limitations.
