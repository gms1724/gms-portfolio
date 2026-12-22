# Portfolio illustration for Gopika Meena S
# Gate between simulation and hardware: reach, collision, frames, then the robot.
# Not employer source.

def ready_for_hardware(report):
    checks = {
        "reach": report["unreachable"] == 0,
        "collision": report["collisions"] == 0,
        "frames": report["tool_frame"] and report["work_object"],
        "path": report["waypoints"] > 0,
    }
    checks["release"] = all(checks.values())
    return checks

if __name__ == "__main__":
    sample = {"unreachable": 0, "collisions": 0, "tool_frame": True, "work_object": True, "waypoints": 24}
    print(ready_for_hardware(sample))
