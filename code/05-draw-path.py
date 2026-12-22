# Portfolio illustration for Gopika Meena S
# Tool-path generation for predefined shapes, then position calibration.
# Not employer source. Trajectories were optimized in RobotStudio.

def rounded_rect(w, h, r, n=8):
    pts = []
    corners = [(w - r, h - r), (r, h - r), (r, r), (w - r, r)]
    for i, (cx, cy) in enumerate(corners):
        a0 = i * 1.57079632679
        for k in range(n):
            a = a0 + 1.57079632679 * k / n
            pts.append((cx + r * __import__("math").cos(a), cy + r * __import__("math").sin(a), 0.0))
    return pts

def even_speed(points, step=12):
    """Resample so the pen does not slow down on short segments."""
    out = [points[0]]
    acc = 0.0
    for a, b in zip(points, points[1:] + points[:1]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        dist = (dx * dx + dy * dy) ** 0.5
        acc += dist
        while acc >= step:
            acc -= step
            t = 1 - acc / dist
            out.append((a[0] + dx * t, a[1] + dy * t, 0.0))
    return out

if __name__ == "__main__":
    path = even_speed(rounded_rect(180, 100, 16))
    print(len(path), "waypoints")
