import React, { useEffect, useRef, useState } from 'react';
import armPhoto from '../art/gallery-arm-photo.webp?inline';
import linePhoto from '../art/gallery-line-photo.webp?inline';
import armPlate from '../art/gallery-arm-plate.webp?inline';
import linePlate from '../art/gallery-line-plate.webp?inline';
import roverPlate from '../art/gallery-arena.webp?inline';
import roverRubble from '../art/gallery-rubble.webp?inline';
import roverSprite from '../art/theater-robo.webp?inline';

const width = 1672;
const height = 941;
const tapeStart = .43;
const tapeEnd = .63;
export const movementMs = 1700;

function useMotionStep(step) {
  const [frame, setFrame] = useState(step);
  const current = useRef(step);
  useEffect(() => {
    const start = current.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-motion-paused');
    if (reduced || step <= start) {
      current.current = step;
      setFrame(step);
      return;
    }
    const began = performance.now();
    let id;
    function advance(now) {
      const fraction = Math.min(1, (now - began) / movementMs);
      current.current = start + (step - start) * fraction;
      setFrame(current.current);
      if (fraction < 1) id = requestAnimationFrame(advance);
    }
    id = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(id);
  }, [step]);
  return frame;
}

function interpolate(values, frame) {
  const index = Math.min(Math.floor(frame), values.length - 2);
  return values[index] + (values[index + 1] - values[index]) * (frame - index);
}

export const rubbleBox = {x:510,y:235,width:276,height:120};
export const roverSize = {width:150,height:147};

const roverRoutes = {
  clear: [[0,144,330,0],[1,365,330,0],[2,650,330,0],[3,1015,330,0]],
  blocked: [[0,144,330,0],[1,365,330,0],[3,365,330,0]],
  detour: [
    [0,144,330,0],[1,365,330,0],[1.45,365,110,-17],[2,650,110,0],
    [2.49,940,110,0],[2.86,940,330,17],[3,1015,330,0],
  ],
};

export function roverPose(frame, obstacle, passed) {
  const route = !obstacle ? roverRoutes.clear : passed ? roverRoutes.detour : roverRoutes.blocked;
  const index = route.findIndex(([time])=>time >= frame);
  const next = route[Math.max(1,index)];
  const previous = route[Math.max(0,index-1)];
  const portion = (frame - previous[0]) / (next[0] - previous[0]);
  return {
    x:previous[1] + (next[1] - previous[1]) * portion,
    y:previous[2] + (next[2] - previous[2]) * portion,
    heading:previous[3] + (next[3] - previous[3]) * portion,
  };
}

export function RoverMissionArt({ run, step }) {
  const frame = useMotionStep(step);
  const {x,y,heading} = roverPose(frame,run.changed,run.passed);
  return <svg className="trial-mission-art" viewBox="0 0 1200 500" aria-hidden="true" focusable="false">
    <image href={roverPlate} width="1200" height="500" />
    <rect className="trial-art-lane" x="52" y="221" width="1075" height="196" rx="7" />
    <g className="trial-art-dock" transform="translate(1015 229)">
      <rect x="-47" y="-17" width="94" height="31" rx="8" />
      <text textAnchor="middle" y="5">Dock</text>
    </g>
    {run.changed && <image href={roverRubble} {...rubbleBox} />}
    <g transform={`translate(${x} ${y}) rotate(${heading})`}>
      <ellipse className="trial-art-shadow" cy="68" rx="69" ry="10" />
      <image href={roverSprite} x={-roverSize.width/2} y={-roverSize.height/2} {...roverSize} />
    </g>
  </svg>;
}

const curves = [
  [20, 510, 250, 455, 365, 449, 535, 580],
  [535, 580, 697, 707, 925, 698, 1050, 534],
  [1050, 534, 1187, 360, 1418, 408, 1560, 467],
];

export function tapePoint(progress) {
  const index = Math.min(Math.floor(progress * 3), 2);
  const t = progress * 3 - index;
  const u = 1 - t;
  const p = curves[index];
  const axis = offset => u ** 3 * p[offset] + 3 * u * u * t * p[offset + 2] +
    3 * u * t * t * p[offset + 4] + t ** 3 * p[offset + 6];
  return {x:axis(0), y:axis(1)};
}

export function tapeProgress(step, changed, passed) {
  return interpolate(changed
    ? [.03, tapeStart, passed ? tapeEnd : tapeStart, passed ? 1 : tapeStart]
    : [.03, .36, .66, 1], step);
}

function tapePath(start, end) {
  return Array.from({length:65}, (_, index) => {
    const {x,y} = tapePoint(start + (end - start) * index / 64);
    return `${index ? 'L' : 'M'}${x} ${y}`;
  }).join(' ');
}

export function LineMissionArt({ run, step }) {
  const frame = useMotionStep(step);
  const progress = tapeProgress(frame, run.changed, run.passed);
  const {x,y} = tapePoint(progress);
  const before = tapePoint(Math.max(0,progress - .002));
  const after = tapePoint(Math.min(1,progress + .002));
  const onGap = run.changed && progress > tapeStart && progress < tapeEnd;
  const search = onGap ? 34 * Math.sin((progress - tapeStart) / (tapeEnd - tapeStart) * Math.PI * 2) : 0;
  const heading = Math.atan2(after.y-before.y, after.x-before.x) * 180 / Math.PI - 23;
  return <svg className="trial-mission-art" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="gallery-line-chassis"><path d="M354 468 L352 432 Q359 408 375 393 L386 382 L414 375 L450 370 Q477 354 493 369 L505 405 L521 426 Q542 412 562 414 Q595 413 599 462 L598 498 Q596 526 575 538 L548 550 L540 562 L510 565 L497 550 L420 557 Q382 565 368 536 Q359 513 354 468 Z" /></clipPath>
    </defs>
    <image href={linePlate} width={width} height={height} />
    <path className="trial-art-tape" d={tapePath(0, run.changed ? tapeStart : 1)} />
    {run.changed && <path className="trial-art-tape" d={tapePath(tapeEnd,1)} />}
    <g transform={`translate(${x} ${y + search}) rotate(${heading})`}>
      <ellipse className="trial-art-shadow" cx="-7" cy="-7" rx="105" ry="35" />
      <ellipse className="trial-art-sensor" data-searching={onGap} rx="25" ry="12" />
      <image href={linePhoto} width={width} height={height} clipPath="url(#gallery-line-chassis)" transform="translate(-510 -566)" />
    </g>
  </svg>;
}

const armMasks = {
  base: 'M72 748 L111 711 L167 691 L163 649 L162 616 L198 599 L210 566 L268 540 L422 538 L427 593 L450 607 L451 676 L492 719 L544 744 L550 783 L105 801 Z',
  upper: 'M131 471 Q135 400 208 345 L359 218 L513 100 Q540 63 601 52 L651 36 L686 57 L717 91 L731 137 L718 202 L664 247 L616 255 L560 235 L502 276 L440 343 L409 398 L428 447 L429 501 L407 548 L371 574 L309 590 L263 587 L215 561 L171 527 L144 499 Z',
  fore: 'M650 37 Q684 33 729 55 L830 102 L898 148 L969 222 L978 256 L953 305 L915 319 L854 296 L791 263 L724 241 L655 244 L607 216 L578 174 L582 117 L606 75 Z',
  claw: 'M936 227 Q956 210 980 221 L1010 238 L1038 266 L1051 313 L1087 331 L1114 358 L1141 396 L1144 431 L1134 500 L1116 527 L1096 527 L1095 460 L1080 433 L1055 415 L1017 419 L991 447 L997 478 L1012 515 L1006 536 L981 531 L955 495 L929 440 L925 412 L943 374 L969 350 L959 315 L934 290 Z',
  sample: 'M994 449 L1069 443 L1114 466 L1110 557 L1025 564 L988 541 Z',
};

const trayFront = 'M943 612 L1061 656 Q1075 666 1095 666 L1534 643 Q1560 642 1561 654 L1557 729 L1072 764 Q1059 764 1042 757 L943 697 Z';
const releaseFrame = 2.58;
const landingFrame = 2.79;
const releaseShoulder = 32;
const releaseElbow = -53;

function phase(frame, start, finish) {
  return Math.min(1, Math.max(0, (frame - start) / (finish - start)));
}

export function armMotion(frame, changed, passed) {
  const shift = changed ? interpolate([-142,-142,passed ? 0 : -142,passed ? 0 : -142],frame) : 0;
  const released = Boolean(passed && frame >= releaseFrame);
  const reach = phase(frame, 2, releaseFrame);
  const lift = phase(frame, landingFrame, 3);
  const reaching = passed && frame >= 2;
  return {
    shift,
    shoulder:reaching ? 10 + (releaseShoulder - 10) * reach - 8 * lift : interpolate([0,-5,passed ? 10 : 3,5],frame),
    elbow:reaching ? -11 + (releaseElbow + 11) * reach + 4 * lift : interpolate([0,7,passed ? -11 : -5,-7],frame),
    released,
    drop:released ? 65 * phase(frame, releaseFrame, landingFrame) ** 2 : 0,
  };
}

export function ArmMissionArt({ run, step }) {
  const frame = useMotionStep(step);
  const {shift,shoulder,elbow,released,drop} = armMotion(frame,run.changed,run.passed);
  return <svg className="trial-mission-art" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
    <defs>
      <image id="gallery-arm-source" href={armPhoto} width={width} height={height} />
      {Object.entries(armMasks).map(([name,path])=><clipPath key={name} id={`gallery-arm-${name}`}><path d={path} /></clipPath>)}
      <clipPath id="gallery-arm-tray-front"><path d={trayFront} /></clipPath>
    </defs>
    <image href={armPlate} width={width} height={height} />
    <g transform={`translate(${shift} 0)`}>
      <ellipse className="trial-art-shadow" cx="295" cy="771" rx="237" ry="40" />
      <use href="#gallery-arm-source" clipPath="url(#gallery-arm-base)" />
      <g transform={`rotate(${shoulder} 324 493)`}>
        <g transform={`rotate(${elbow} 644 147)`}>
          <use href="#gallery-arm-source" clipPath="url(#gallery-arm-fore)" />
          <g transform={`rotate(${-shoulder-elbow} 982 287)`}>
            <use href="#gallery-arm-source" clipPath="url(#gallery-arm-claw)" />
            {!released && <use href="#gallery-arm-source" clipPath="url(#gallery-arm-sample)" />}
          </g>
        </g>
        <use href="#gallery-arm-source" clipPath="url(#gallery-arm-upper)" />
      </g>
    </g>
    {released && <g transform={`translate(${shift} ${drop}) rotate(${releaseShoulder} 324 493) rotate(${releaseElbow} 644 147) rotate(${-releaseShoulder-releaseElbow} 982 287)`}>
      <use href="#gallery-arm-source" clipPath="url(#gallery-arm-sample)" />
    </g>}
    <image href={armPlate} width={width} height={height} clipPath="url(#gallery-arm-tray-front)" />
  </svg>;
}
