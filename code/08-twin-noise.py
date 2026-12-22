# Portfolio illustration for Gopika Meena S
# Digital twin: noisy IMU, GPS, and LiDAR before field flight.
# Not employer source. Telemetry was also reviewed in MATLAB.

import random

def imu(true_rate, sigma=0.02):
    return true_rate + random.gauss(0, sigma)

def gps(true_xy, sigma=0.8):
    return (true_xy[0] + random.gauss(0, sigma), true_xy[1] + random.gauss(0, sigma))

def lidar(true_range, drop=0.04):
    if random.random() < drop:
        return None
    return max(0.05, true_range + random.gauss(0, 0.05))

def fuse(measured, previous, alpha=0.25):
    if measured is None:
        return previous
    return previous + alpha * (measured - previous)

if __name__ == "__main__":
    est = 0.0
    for k in range(5):
        est = fuse(imu(0.3), est)
        print(round(est, 3))
