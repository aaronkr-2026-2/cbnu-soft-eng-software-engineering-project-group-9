from __future__ import annotations

import numpy as np

HAND_EDGES = [
    (0, 1),
    (1, 2),
    (2, 3),
    (3, 4),
    (0, 5),
    (5, 6),
    (6, 7),
    (7, 8),
    (5, 9),
    (9, 10),
    (10, 11),
    (11, 12),
    (9, 13),
    (13, 14),
    (14, 15),
    (15, 16),
    (13, 17),
    (17, 18),
    (18, 19),
    (19, 20),
    (0, 17),
]


def pose_to_jsonable(frames: np.ndarray, max_frames: int | None = None) -> list:
    # Preserve the extracted geometry, including face/hand contact and palm
    # foreshortening. Independently resizing palms amplifies tracking noise.
    x = np.asarray(frames, dtype=np.float32)
    if max_frames is not None and len(x) > max_frames:
        ids = np.linspace(0, len(x) - 1, max_frames).round().astype(int)
        x = x[ids]
    values = x.astype(object)
    values[~np.isfinite(x)] = None
    return values.tolist()
