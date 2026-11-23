import React, { useEffect, useRef, useState } from 'react';

const pictureSize = 96;
const zoomLevels = [1, 3, 12];
const clampPixel = value => Math.max(0, Math.min(pictureSize - 1, value));

function pixelWindow(zoom, x, y) {
  const size = pictureSize / zoom;
  const edge = position => Math.min(pictureSize - size, Math.max(0, position - size / 2));
  return {size, left: edge(x), top: edge(y)};
}

export function PixelPicture({ zoom = 1, centerX = 48, centerY = 48, onSample }) {
  const ref = useRef(null);
  useEffect(() => {
    const source = document.createElement('canvas');
    source.width = source.height = pictureSize;
    const p = source.getContext('2d');
    const sky = p.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, '#453c96');
    sky.addColorStop(1, '#ffbd91');
    p.fillStyle = sky;
    p.fillRect(0, 0, 96, 96);
    function ellipse(color, x, y, w, h, angle = 0) {
      p.fillStyle = color;
      p.beginPath();
      p.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
      p.fill();
    }
    ellipse('#ffe4a2', 76, 19, 10, 10);
    ellipse('#414b66', 47, 107, 59, 30);
    ellipse('#a65e41', 48, 83, 23, 26);
    ellipse('#854c37', 25, 50, 9, 23, .35);
    ellipse('#854c37', 71, 50, 9, 23, -.35);
    ellipse('#e7a66e', 48, 47, 24, 25);
    ellipse('#43323a', 38, 45, 3, 4);
    ellipse('#43323a', 58, 45, 3, 4);
    ellipse('#ffd1a5', 48, 60, 15, 10);
    ellipse('#43323a', 48, 55, 7, 4);
    ellipse('#d87387', 48, 64, 4, 4);
    const ctx = ref.current.getContext('2d');
    const {size, left, top} = pixelWindow(zoom, centerX, centerY);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, left, top, size, size, 0, 0, 288, 288);
    if (onSample) onSample(Array.from(p.getImageData(centerX, centerY, 1, 1).data).slice(0, 3));
  }, [zoom, centerX, centerY, onSample]);
  return <canvas className="pixel-picture" ref={ref} width="288" height="288" role="img"
    aria-label={zoom === 1 ? 'Illustration of a brown dog at sunset' : 'Magnified dog illustration showing square pixels'} />;
}

function Choices({ options, value, select }) {
  return <div className="controls">{options.map((option, index) =>
    <button key={option} aria-pressed={value === index} onClick={() => select(index)}>{option}</button>
  )}</div>;
}

function Pixels() {
  const [level, setLevel] = useState(0);
  const [x, setX] = useState(48);
  const [y, setY] = useState(48);
  const [sample, setSample] = useState([]);
  const zoom = zoomLevels[level];
  const crop = pixelWindow(zoom, x, y);

  function selectSpot(nextX, nextY, zoomIn = false) {
    setX(clampPixel(nextX));
    setY(clampPixel(nextY));
    if (zoomIn || level === 0) setLevel(zoomLevels.length - 1);
  }

  function selectFromPicture(event) {
    if (event.detail === 0) {
      selectSpot(x, y, true);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    selectSpot(Math.floor((event.clientX - rect.left) / rect.width * pictureSize),
      Math.floor((event.clientY - rect.top) / rect.height * pictureSize), true);
  }

  function moveSpot(event) {
    const offsets = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1]};
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    selectSpot(x + offset[0], y + offset[1]);
  }
  return <>
    <div className="lesson-bench pixel-inspector">
      <div className="lesson-display">
        <h2>Magnify the picture</h2>
        <div className="lesson-pixel-views">
          <figure className="lesson-locator">
            <button type="button" className="lesson-pixel-picker" aria-label="Select and zoom a spot on the dog picture" onClick={selectFromPicture} onKeyDown={moveSpot}>
              <PixelPicture /><span aria-hidden="true" style={{left: (x+.5)/pictureSize*100+'%', top: (y+.5)/pictureSize*100+'%'}} />
            </button>
            <figcaption>Click or tap a spot</figcaption>
          </figure>
          <div className="pixel-zoom-frame">
            <div className="lesson-pixel-detail" data-zoom={zoom}>
              <PixelPicture zoom={zoom} centerX={x} centerY={y} onSample={setSample} />
              <span aria-hidden="true" style={{left: (x-crop.left)/crop.size*100+'%',top: (y-crop.top)/crop.size*100+'%',width: 100/crop.size+'%',height: 100/crop.size+'%'}} />
            </div>
          </div>
        </div>
        <Choices options={['1×', '3×', '12×']} value={level} select={setLevel} />
      </div>
      <div className="lesson-controls tilt-controls">
        <h3>Inspect one pixel</h3>
        <p>Select a spot on the small picture to zoom in. Compare a sky pixel with a pixel on the dog. Use the arrow keys on the picture or the sliders to move one pixel at a time.</p>
        <label>Pixel column <input type="range" min="0" max={pictureSize - 1} value={x} onChange={event => selectSpot(+event.target.value, y)} /><output>{x}</output></label>
        <label>Pixel row <input type="range" min="0" max={pictureSize - 1} value={y} onChange={event => selectSpot(x, +event.target.value)} /><output>{y}</output></label>
        <div className="lesson-rgb"><span className="color-sample" style={{backgroundColor:'rgb(' + sample.join(',') + ')'}} aria-hidden="true" />
          <dl aria-label="Selected pixel color">{['Red','Green','Blue'].map((name,i)=><div key={name}><dt>{name}</dt><dd>{sample[i] ?? '—'}</dd></div>)}</dl>
        </div>
        <p><strong>What the numbers mean.</strong> Red, green, and blue mix to make the selected color. A higher value adds more of that color.</p>
      </div>
    </div>
  </>;
}

const smile = [[0,1,0,1,0], [0,0,0,0,0], [0,0,0,0,0], [1,0,0,0,1], [0,1,1,1,0]];

function Decode() {
  const [reveal, setReveal] = useState(false);
  const [brightness, setBrightness] = useState(255);
  return <div className="lesson-bench">
    <div className="lesson-display">
      <h2>Read a 5 × 5 grid</h2>
    <table className="number-grid" aria-label="Pixel brightness grid"><tbody>
      {smile.map((row, y) => <tr key={y}>{row.map((bit, x) => {
        const gray = bit * brightness;
        return <td key={x} style={reveal ? { background: 'rgb(' + [gray, gray, gray].join(',') + ')', color: gray > 145 ? '#141429' : 'white' } : undefined}>{gray}</td>;
      })}</tr>)}
    </tbody></table>
    </div>
    <div className="lesson-controls">
      <h3>Turn numbers into shades</h3>
      <p>Each number belongs to one square in the same row and column. In grayscale, 0 is black, 255 is white, and numbers between them are gray. Guess the picture, then reveal the shades.</p>
      <div className="controls"><button aria-pressed={reveal} onClick={() => setReveal(!reveal)}>{reveal ? 'Hide shades' : 'Reveal shades'}</button></div>
      {reveal && <><label className="range-field">Bright pixels <input type="range" min="0" max="255" value={brightness} onChange={event => setBrightness(Number(event.target.value))} /> <output>{brightness}</output></label>
      <p role="status">{brightness === 0 ? 'All squares are black now.' : 'The bright squares form a smiley face.'} Try 100 to dim the bright squares while keeping them in place.</p></>}
    </div>
  </div>;
}

const wave = [0, 40, 80, 40, 0, -40, -80, -40, 0];

function Sound() {
  const [rate, setRate] = useState(-1);
  const samples = wave.map((value, index) => ({ value, index })).filter(({ index }) => rate === 1 || (rate === 0 && index % 2 === 0));
  return <div className="lesson-bench lesson-sound">
    <div className="lesson-display">
      <h2>Measure the wave</h2>
    <svg className="wave" viewBox="-8 0 256 120" role="img" aria-label="Waveform and selected sampling points">
      <line x1="0" x2="240" y1="60" y2="60" stroke="#777697" />
      <path d="M0 60 Q18 51 30 40 Q48 20 60 20 Q72 20 90 40 Q108 58 120 60 Q136 64 150 80 Q168 100 180 100 Q192 100 210 80 Q226 65 240 60" fill="none" stroke="currentColor" strokeWidth="2" />
      <g key={rate}>{samples.map(({ value, index }, order) =>
        <circle key={index} cx={index * 30} cy={60 - value / 2} r="4" style={{ animationDelay: order * 45 + 'ms' }} />
      )}</g>
    </svg>
    </div>
    <div className="lesson-controls">
      <h3>Choose how often to measure</h3>
      <p>Read the graph from left to right. Each dot gives the wave’s height at one moment. Switch from fewer to more samples and count the new dots between the original ones.</p>
      <Choices options={['Fewer samples', 'More samples']} value={rate} select={setRate} />
      <label className="range-field">Sample density <input type="range" min="-1" max="1" value={rate} onChange={event => setRate(+event.target.value)} /></label>
      <div className="lesson-samples" aria-live="polite">{samples.length ? <><strong>{samples.length} samples</strong><div>{samples.map(({index,value})=><code key={index}>{value}</code>)}</div></> : 'Choose a sampling rate to see the measurements.'}</div>
    </div>
  </div>;
}

const poses = [[0,0,-1000], [710,0,-710], [0,-710,-710], [635,-430,-1320]];
const columns = ['Movement', 'X', 'Y', 'Z'];

function Motion() {
  const [pose, setPose] = useState(0);
  return <div className="lesson-bench lesson-motion">
    <div className="lesson-display">
      <h2>Move the virtual micro:bit</h2>
      <div className="motion-demo">
      <div className="board" data-pose={pose} aria-hidden="true"><b>A</b><span className="leds">{Array.from({ length: 25 }, (_, i) => <i key={i} />)}</span><b>B</b></div>
      </div>
      <Choices options={['Flat', 'Tilt left', 'Tilt forward', 'Shake']} value={pose} select={setPose} />
    </div>
    <div className="lesson-controls">
      <h3>Compare with the flat board</h3>
      <p>Start flat. Compare X for a left tilt and Y for a forward tilt. Also watch Z: tilting can change more than one axis.</p>
      <div className="table-scroll"><table className="data-table lesson-axis-table">
        <thead><tr><th scope="col">Axis</th><th scope="col">Flat</th><th scope="col">Selected</th></tr></thead>
        <tbody>{poses[pose].map((value,i)=><tr key={columns[i+1]} data-changed={value!==poses[0][i]}><th scope="row">{columns[i+1]} <small>{['side to side','forward and back','up and down'][i]}</small></th><td>{poses[0][i]}</td><td>{value}</td></tr>)}</tbody>
      </table></div>
      <p>These are example readings in milli-g (mg). Gravity affects the readings even when the board is still.</p>
    </div>
  </div>;
}

const code = 'from microbit import *\n\nwhile True:\n    if button_a.was_pressed():\n        display.scroll(str(accelerometer.get_values()))\n    sleep(20)';

function Setup() {
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('Code copied.');
    } catch {
      setStatus('Select and copy the code directly.');
    }
  }
  return <div className="lesson-bench lesson-setup">
    <div className="lesson-display">
      <h2>Get your board ready</h2>
      <p>One partner moves the board. The other records the readings. Swap roles during the lab.</p>
      <ol className="instructions">
        <li><strong>Connect.</strong> Plug the micro:bit into your computer with a USB data cable.</li>
        <li><strong>Transfer.</strong> Paste the program into the <a href="https://python.microbit.org/" target="_blank" rel="noreferrer">micro:bit Python Editor</a> and transfer it to the board.</li>
        <li><strong>Test.</strong> Set the board flat and press A. Watch for three values in X, Y, Z order.</li>
      </ol>
    </div>
    <div className="lesson-controls">
      <h3>Starter program</h3>
      <pre><code>{code}</code></pre>
      <div className="controls"><button onClick={copy}>Copy code</button><span role="status">{status}</span></div>
      <p>Using a virtual board? Continue to the next scene and capture a simulated reading.</p>
    </div>
  </div>;
}

const tableKey = 'robo-motion-records';

function readRows() {
  try {
    const saved = JSON.parse(localStorage.getItem(tableKey));
    if (Array.isArray(saved) && saved.length === 3 && saved.every(row =>
      Array.isArray(row) && row.length === 4 && row.every(cell => typeof cell === 'string')
    )) return saved;
  } catch {
    // Start with empty rows if storage is unavailable.
  }
  return Array.from({ length: 3 }, () => ['', '', '', '']);
}

function Lab() {
  const [rows, setRows] = useState(readRows);
  const [status, setStatus] = useState('');
  function edit(y, x, value) {
    setRows(previous => previous.map((row, i) => i === y ? row.map((cell, j) => j === x ? value : cell) : row));
    setStatus('Unsaved changes.');
  }
  function save(event) {
    event.preventDefault();
    try {
      localStorage.setItem(tableKey, JSON.stringify(rows));
      setStatus('Table saved on this browser.');
    } catch {
      setStatus('This browser could not save the table.');
    }
  }
  return <>
    <h2>Record your accelerometer readings</h2>
    <p>Choose three movements. Start flat for a baseline. For each movement, press A and enter the signed readings in order. Hold a tilt while pressing A, or press A during a gentle shake.</p>
    <form onSubmit={save}>
      <div className="table-scroll"><table className="records">
        <caption className="sr-only">Accelerometer Value Table</caption>
        <thead><tr>{columns.map((name, i) => <th key={name} scope="col">{name}{i > 0 && ' (mg)'}</th>)}</tr></thead>
        <tbody>{rows.map((row, y) => <tr key={y}>{row.map((value, x) => <td key={x}>
          <input aria-label={columns[x] + ', row ' + (y + 1)} type={x ? 'number' : 'text'}
            placeholder={x === 0 ? ['Flat', 'Tilted', 'Shaken'][y] : undefined} value={value}
            onChange={event => edit(y, x, event.target.value)} />
        </td>)}</tr>)}</tbody>
      </table></div>
      <div className="controls"><button type="submit">Save table</button><span role="status">{status}</span></div>
    </form>
    <h3>Partner challenge</h3>
    <p>Cover the movement name and ask a partner to guess it from the readings. Which axis changed most compared with flat? Explain your clue, then swap.</p>
  </>;
}

const clues = [
  ['Picture', 'A grid of pixels', 'The dog picture is stored as color values arranged in rows and columns.'],
  ['Sound', 'A sequence of samples', 'Each sample measures the height of the sound wave at one moment.'],
  ['Motion', 'Three axis readings', 'An accelerometer reports X, Y, and Z. At the cable bump, the motion trace spiked.'],
];

function Recap({ prediction, readings }) {
  const latest = readings.at(-1);
  return <>
    <h2>Explain what the clues revealed</h2>
    <div className="lesson-recap-grid">{clues.map(([title, answer, example]) => <article key={title}><h3>{title}</h3><strong>{answer}</strong><p>{example}</p></article>)}</div>
    <div className="lesson-bench lesson-case-review">
      <div className="lesson-display"><h3>Revisit your prediction</h3>
        {prediction ? <p>Your opening prediction was <strong>{prediction}</strong>. Which clue would you use to keep or revise it?</p> : <p>Return to <a href="#curriculum/mystery">The Mystery Signal</a> to see the original question.</p>}
      </div>
      <div className="lesson-controls"><h3>Use one piece of evidence</h3>
        {latest ? <p>Your latest reading was <strong>{latest.motion}</strong> ({latest.source.toLowerCase()}). X: {latest.values[0]}, Y: {latest.values[1]}, Z: {latest.values[2]} mg. Compare it with your flat reading and name the axis that changed most.</p> : <p>Look at the motion trace in <a href="#curriculum/mystery">Scene 1</a>. Explain what the four-second peak tells you about Robo.</p>}
        <a className="secondary" href="#notebook/conclusion">Write your explanation</a>
      </div>
    </div>
  </>;
}

const activities = { pixels: Pixels, decode: Decode, sound: Sound, motion: Motion, setup: Setup, lab: Lab, recap: Recap };

export function Activity({ slug, prediction, readings = [] }) {
  const Lesson = activities[slug];
  return <section className="panel"><Lesson prediction={prediction} readings={readings} /></section>;
}
