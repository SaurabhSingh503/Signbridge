# Landmark format (version 1)

Written by the web app and read by the Python code in `ml/`.

```json
{
  "format": "signbridge-landmarks",
  "version": 1,
  "created": "2026-11-30T10:00:00Z",
  "frames": [
    {
      "t": 0,
      "left":  [[x, y, z], "... 21 points ..."],
      "right": null,
      "pose":  [[x, y, z], "... 33 points ..."],
      "poseVis": [0.99, "... 33 numbers ..."]
    }
  ]
}
```

- `x`, `y` are 0..1 across the image. `z` is relative depth.
- A hand or pose that was not detected is `null`. Never silently fill it with zeros.
- `left` and `right` are MediaPipe's labels for the unmirrored image and may be the
  opposite of the signer's anatomical hand. Training and live use the same rule.
- Models: MediaPipe Hand Landmarker and Pose Landmarker (lite), float16.
- Normalisation (shoulder-relative position and scale) is applied later, in
  `ml/src/preprocessing`, so the raw numbers here stay untouched.

Load a sample in Python:

```python
import json, numpy as np
d = json.load(open("sample.landmarks.json"))
frames = d["frames"]
nan = [[float("nan")] * 3] * 21
left = np.array([f["left"] or nan for f in frames])   # shape (T, 21, 3)
print(left.shape, "frames with a left hand:", sum(f["left"] is not None for f in frames))
```