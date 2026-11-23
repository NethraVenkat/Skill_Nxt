// Grid units are shared by rendering, planning, sensing and metrics.
export const WIDTH = 18;
export const HEIGHT = 12;
export const RADIUS = .32;
export const START = [1, 9];
export const GOAL = [16, 2];
export const key = ([x, y]) => `${x},${y}`;
export const same = (a, b) => key(a) === key(b);
export const DIRECTIONS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
export const DEFAULT_OBSTACLES = [
  ...Array.from({length: 8}, (_, y) => [6, y + 2]),
  ...Array.from({length: 7}, (_, y) => [11, y]),
  [12, 6], [13, 6], [14, 6], [3, 4], [3, 5], [15, 9], [16, 9],
].map(key);
export function free(point, obstacles) {
  return Number.isInteger(point[0]) && Number.isInteger(point[1]) && point[0] >= 0 && point[0] < WIDTH && point[1] >= 0 && point[1] < HEIGHT && !obstacles.includes(key(point));
}
export function canMove(from, to, obstacles) {
  // Orthogonal centre-to-centre moves keep the entire circular body clear.
  return free(from, obstacles) && free(to, obstacles) && Math.abs(to[0]-from[0]) + Math.abs(to[1]-from[1]) === 1;
}
export function shortestPath(start, goal, obstacles) {
  if (!free(start, obstacles) || !free(goal, obstacles)) return null;
  const queue = [start], parents = new Map([[key(start), null]]);
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (same(current, goal)) {
      const path = [];
      for (let p = current; p; p = parents.get(key(p))) path.push(p);
      return path.reverse();
    }
    for (const delta of Object.values(DIRECTIONS)) {
      const next = current.map((v, axis) => v + delta[axis]);
      if (free(next, obstacles) && !parents.has(key(next))) { parents.set(key(next), current); queue.push(next); }
    }
  }
  return null;
}
export function toCode(path) {
  if (!path) return '# No route to goal';
  return path.slice(1).map((p, i) => Object.keys(DIRECTIONS).find(d => DIRECTIONS[d].every((v, a) => p[a]-path[i][a] === v))).join('\n');
}
export function parseCode(code, obstacles) {
  const path = [START];
  for (const [i, raw] of code.split('\n').entries()) {
    const line = raw.split('#')[0].trim().toUpperCase();
    if (!line) continue;
    const match = /^([NESW])(?:\s+([1-9]\d?))?$/.exec(line);
    if (!match) throw new Error(`Line ${i+1}: use N, E, S or W, optionally followed by 1–99.`);
    for (let j = 0; j < Number(match[2] || 1); j++) {
      const from = path.at(-1), next = from.map((v, a) => v + DIRECTIONS[match[1]][a]);
      if (same(from, GOAL)) throw new Error(`Line ${i+1}: the route must stop at the goal.`);
      if (!canMove(from, next, obstacles)) throw new Error(`Line ${i+1}: move blocked at (${next.join(', ')}). Plan was not applied.`);
      path.push(next);
      if (path.length > 2000) throw new Error('Plan exceeds 2,000 moves.');
    }
  }
  if (!same(path.at(-1), GOAL)) throw new Error('Plan must finish at the goal (16, 2).');
  return path;
}
export function sensors(position, obstacles) {
  return Object.entries(DIRECTIONS).map(([direction, delta]) => {
    let cells = 0, p = position;
    while (free(p.map((v, a) => v + delta[a]), obstacles)) { cells++; p = p.map((v, a) => v + delta[a]); }
    return {direction, distance: Number((cells + .5 - RADIUS).toFixed(2))};
  });
}
export function efficiency(optimalDistance, actualDistance, complete) {
  return complete && actualDistance > 0 ? Math.min(100, 100 * optimalDistance / actualDistance) : null;
}
export function validateSaved(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.obstacles) || value.obstacles.length > WIDTH*HEIGHT || value.obstacles.some(p => typeof p !== 'string' || !/^\d+,\d+$/.test(p) || !free(p.split(',').map(Number), [])) || value.obstacles.includes(key(START)) || value.obstacles.includes(key(GOAL)) || typeof value.code !== 'string') throw new Error('Saved plan is invalid.');
  return {...value, path: parseCode(value.code, value.obstacles)};
}
