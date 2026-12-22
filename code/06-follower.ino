// Portfolio illustration for Gopika Meena S
// ESP32 master-follower: record, playback, and live lead-through.
// Not employer source. Mechanics were modeled in Fusion 360.

#include <ESP32Servo.h>

Servo follower[4];
const int pins[4] = {13, 12, 14, 27};
int taught[64][4];
int count = 0;
bool recording = false;

void setup() {
  for (int i = 0; i < 4; i++) follower[i].attach(pins[i]);
  Serial.begin(115200);
}

void applyJoints(const int q[4]) {
  for (int i = 0; i < 4; i++) follower[i].write(q[i]);
}

void loop() {
  if (Serial.available() < 5) return;
  char cmd = Serial.read();
  int q[4];
  for (int i = 0; i < 4; i++) q[i] = Serial.read();
  applyJoints(q);
  if (cmd == 'R' && count < 64) {
    for (int i = 0; i < 4; i++) taught[count][i] = q[i];
    count++;
  }
  if (cmd == 'P') {
    for (int n = 0; n < count; n++) {
      applyJoints(taught[n]);
      delay(40);
    }
  }
}
