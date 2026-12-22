# Portfolio illustration for Gopika Meena S
# Hand position mapped to arm joints for a more natural operator interface.
# Not employer source. Responsiveness was evaluated in RobotStudio.

def map_hand_to_joints(x, y, z):
    """x, y, z are normalized camera-frame coordinates in 0..1."""
    j1 = (x - 0.5) * 2.2          # base yaw
    j2 = (0.55 - y) * 1.4         # shoulder
    j3 = (z - 0.45) * 1.1         # elbow
    j4 = (x - 0.5) * -0.4         # wrist counter-rotate
    return (j1, j2, j3, j4)

def in_range(joints, limit=1.6):
    return all(abs(v) <= limit for v in joints)

if __name__ == "__main__":
    sample = map_hand_to_joints(0.72, 0.40, 0.55)
    print(sample, "ok" if in_range(sample) else "clamp")
