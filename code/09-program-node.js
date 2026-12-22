// Portfolio illustration for Gopika Meena S
// A program-node contribution: operator fields in, digital out to the gripper.
// Not a Universal Robots SDK sample and not employer URCap source.

function contribute(node, io) {
  const port = Number(node.fields.port ?? 0);
  const grip = Boolean(node.fields.vacuum);
  io.setDigitalOut(port, grip ? 1 : 0);
  return {
    status: grip ? "grip" : "release",
    port
  };
}

function validate(node) {
  const port = Number(node.fields.port);
  if (!Number.isInteger(port) || port < 0 || port > 7) {
    return "Choose a digital output from 0 to 7.";
  }
  return null;
}

if (typeof module !== "undefined") {
  module.exports = { contribute, validate };
}
