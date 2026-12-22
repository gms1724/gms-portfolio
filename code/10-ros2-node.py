# Portfolio illustration for Gopika Meena S
# ROS 2 autonomy sketch: scan in, hold if an obstacle is inside the keep-out.
# Not employer source. Real modules used ROS 2, Gazebo, and PX4.

class Avoidance:
    def __init__(self, keep_out=1.2):
        self.keep_out = keep_out
        self.mode = "track"

    def on_scan(self, ranges):
        finite = [r for r in ranges if r == r and r > 0.05]
        nearest = min(finite) if finite else 99.0
        self.mode = "hold" if nearest < self.keep_out else "track"
        return {"mode": self.mode, "nearest": nearest}

if __name__ == "__main__":
    node = Avoidance()
    print(node.on_scan([2.4, 2.1, 0.8, 3.0]))
    print(node.on_scan([2.4, 2.1, 1.8, 3.0]))
