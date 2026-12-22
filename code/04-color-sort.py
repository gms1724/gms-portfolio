# Portfolio illustration for Gopika Meena S
# Color identification driving a DOBOT pick-and-place sort.
# Not employer source. The cell was proven in simulation.

BINS = {"red": 0, "green": 1, "blue": 2}

def classify(h):
    """h is an OpenCV hue in 0..179."""
    if h < 12 or h > 168:
        return "red"
    if 35 <= h <= 85:
        return "green"
    if 90 <= h <= 130:
        return "blue"
    return None

def place_pose(color, pitch=80):
    slot = BINS[color]
    return {"x": 180 + slot * pitch, "y": -120, "z": 40}

if __name__ == "__main__":
    for hue in (4, 60, 110, 20):
        name = classify(hue)
        print(hue, name, None if name is None else place_pose(name))
