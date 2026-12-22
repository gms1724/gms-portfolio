# Portfolio illustration for Gopika Meena S
# Welding trajectory with torch orientation held along the seam.
# Not employer source. ABB RobotStudio remained the verification tool.

import math

def seam(t):
    """Unit progress t in [0, 1] along a straight carrier seam."""
    return (120.0 + 480.0 * t, 40.0, 180.0)

def torch_pose(t):
    x, y, z = seam(t)
    # Keep the torch normal to the seam and tipped 15 degrees toward travel.
    yaw = 0.0
    pitch = math.radians(15)
    return {"xyz": (x, y, z), "yaw": yaw, "pitch": pitch}

def samples(n=12):
    return [torch_pose(i / (n - 1)) for i in range(n)]

if __name__ == "__main__":
    for i, pose in enumerate(samples()):
        print(i, pose["xyz"], round(pose["pitch"], 3))
