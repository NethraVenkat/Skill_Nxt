import React, { useEffect, useRef, useState } from 'react';
import A from '../assets/index';
import { COINS, NOTES } from '../data/currencyData';
/* ══════════════ currency/CurrencyViewer.jsx ══════════════ */
function Inspector({ kind, idx }) {
  const [rot,setRot] = useState(0);
  const [snap,setSnap] = useState(true);
  const drag = useRef(null);
  const dragged = useRef(false);
  useEffect(() => { setRot(0); setSnap(true); }, [kind, idx]);

  const down = e => { if (e.button !== 0) return; dragged.current = false; drag.current = { x:e.clientX, r:rot }; setSnap(false); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (!drag.current) return; if (Math.abs(e.clientX - drag.current.x) > 4) dragged.current = true; setRot(drag.current.r + (e.clientX - drag.current.x) * 0.7); };
  const up   = () => { drag.current = null; setSnap(true); };

  const face = Math.abs(((rot % 360) + 360) % 360 - 180) < 90 ? "back" : "front";
  const edgeOn = Math.abs(Math.cos(rot * Math.PI / 180)) < 0.08;
  const goldRim = idx === 2 || idx === 3;
  const item = kind === "coin" ? COINS[idx] : NOTES[idx];
  const front = kind === "coin" ? A.COINF[idx] : A.NOTEF[idx];
  const back  = kind === "coin" ? A.COINB[idx] : A.NOTEB[idx];

  return (
    <div className="inspect">
      <h3>Interactive 3D view</h3>
      <p className="hint">Drag to rotate · click to flip</p>
      <div className="stage3d" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={() => { if (!dragged.current) { setSnap(true); setRot(r => r + 180); } }}>
        <div className={"flipper " + kind + (snap ? " snap" : "")} style={{ transform:"rotateY(" + rot + "deg)" }}>
          {kind === "coin" && <span className="coin-rim" aria-hidden="true">
            {Array.from({ length: 72 }, (_, k) => {
              const light = Math.round(42 + 18 * Math.cos((k * 5 - 45) * Math.PI / 180));
              return <i key={k} style={{ transform: 'rotateZ(' + k * 5 + 'deg) translateX(99px) rotateY(90deg)',
                backgroundColor: goldRim ? 'hsl(42 52% ' + light + '%)' : 'hsl(42 7% ' + light + '%)' }}/>;
            })}
          </span>}
          <span className="face"><img src={front} alt={"₹" + item.v + " front"} draggable="false"/></span>
          <span className="face back"><img src={back} alt={"₹" + item.v + " back"} draggable="false"/></span>
        </div>
      </div>
      <div className="exrow">
        <button className={"exbtn" + (face === "front" ? " on" : "")} onClick={() => { setSnap(true); setRot(0); }}>Front view</button>
        <button className={"exbtn" + (face === "back" ? " on" : "")} onClick={() => { setSnap(true); setRot(180); }}>Back view</button>
        <button className="exbtn" onClick={() => { setSnap(true); setRot(90); }}>Edge view</button>
      </div>
      <div className="exfacts">
        <div><span>Denomination</span><b>₹{item.v}</b></div>
        <div><span>{kind === "coin" ? "Material" : "Colour"}</span><b>{kind === "coin" ? item.metal : item.colour}</b></div>
        <div><span>Showing</span><b>{edgeOn ? "Edge" : face === "front" ? "Front" : "Back"}</b></div>
      </div>
      <p className="hint" style={{marginTop:10}}>{item.note}</p>
    </div>
  );
}

export { Inspector };
