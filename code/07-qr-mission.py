# Portfolio illustration for Gopika Meena S
# Delivery mission: navigate, read a QR target, keep a livestream heartbeat.
# Not employer source. Missions were tested with PX4 SITL, ROS 2, and Gazebo.

class Mission:
    def __init__(self):
        self.state = "navigate"

    def step(self, pose, qr_text, camera_ok):
        if not camera_ok:
            self.state = "hold"
            return self.state
        if self.state == "navigate" and pose["dist_to_pad"] < 1.5 and qr_text:
            self.state = "identify"
        if self.state == "identify" and qr_text.startswith("PAD-"):
            self.state = "deliver"
        if self.state == "deliver" and pose["alt"] < 0.4:
            self.state = "release"
        return self.state

if __name__ == "__main__":
    m = Mission()
    print(m.step({"dist_to_pad": 1.2, "alt": 2.0}, "PAD-04", True))
    print(m.step({"dist_to_pad": 0.3, "alt": 0.3}, "PAD-04", True))
