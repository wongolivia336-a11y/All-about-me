// Angles are in degrees, velocity in degrees per second, dt in seconds.
const friction = 5.6;
const topSpeed = 1080;

export function wheelPixels(event: WheelEvent) {
  const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? 240 : 1;
  const axis = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  return axis * unit;
}

// Velocity accumulates with wheel cadence. Reversing brakes the previous spin
// immediately so one small reverse gesture can steer a fast wheel.
export function wheelKick(speed: number, pixels: number) {
  const carried = speed * pixels > 0 ? speed : 0;
  return Math.max(-topSpeed, Math.min(topSpeed, carried + pixels * .8 * friction));
}

// Integrate the decay analytically so 60 and 120 Hz travel the same distance.
export function coast(angle: number, speed: number, dt: number) {
  const spin = speed * Math.exp(-friction * dt);
  const stop = angle + speed / friction;
  return { angle: stop - spin / friction, spin, stop };
}

// Critically damped return to the nearest quarter turn.
export function settle(angle: number, speed: number, target: number, dt: number) {
  const rate = 13;
  const gap = angle - target;
  const slope = speed + rate * gap;
  const decay = Math.exp(-rate * dt);
  return {
    angle: target + (gap + slope * dt) * decay,
    spin: (speed - rate * slope * dt) * decay,
  };
}
