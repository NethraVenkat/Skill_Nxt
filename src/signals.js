export const duration = 8;
export const bumpTime = 4;
export function signal(time, sound = false) {
  const bump = Math.exp(-Math.pow((time - bumpTime) * (sound ? 3.5 : 2), 2));
  return sound ? Math.sin(time * 39) * (0.06 + bump * .85) : bump * .82;
}
export function trace(sound) {
  return Array.from({length:241}, (_, i) => [i * 2, 20 - 17 * signal(i * duration / 240, sound)].join(',')).join(' ');
}
