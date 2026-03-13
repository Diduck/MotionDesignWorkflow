/**
 * CerveauFascinant — Crypto-Narrator template (dark + blue glow)
 * Subject: "Le cerveau humain contient 86 milliards de neurones"
 * Generated from storyboard: cerveau-fascinant.json
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { Typewriter } from "../lib/toolkit";
import { ProgressRing } from "../lib/visuals";

const BG="#0a0e1a",BG2="#1a2340",PRI="#2196F3",GOLD="#c8a832",GLOW="#40b0ff",SURF="#142040",TX="#ffffff",TXM="#8899aa";
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});
const gF=`drop-shadow(0 0 12px ${GLOW}) drop-shadow(0 0 24px rgba(64,176,255,0.3))`;

const DarkBg:React.FC<{center?:string}>=({center="50% 20%"})=>(
  <div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at ${center},${BG2},${BG})`}}/>);

/* Brain hemisphere — anatomical outline with sulci */
const BrainOutline:React.FC<{fl:number}>=({fl})=>{
  const totalLen=3000;
  const drawn=interpolate(fl,[3,27],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const op=interpolate(fl,[3,7],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const pulse=0.85+Math.sin(fl*0.06)*0.15;
  return(
    <svg width={600} height={500} viewBox="0 0 300 250"
      style={{position:"absolute",left:240,top:200,opacity:op*pulse,filter:gF}}>
      {/* Brain outer shape */}
      <path d="M50,180 Q10,140 20,90 Q30,30 80,15 Q120,0 160,8 Q200,0 240,20 Q280,40 285,90 Q290,140 260,175 Q230,210 190,220 Q150,230 110,220 Q70,210 50,180Z"
        fill="none" stroke={GLOW} strokeWidth={2.5}
        strokeDasharray={totalLen} strokeDashoffset={drawn}/>
      {/* Sulci (brain folds) */}
      {[
        "M80,50 Q120,70 160,45 Q200,30 230,50",
        "M60,90 Q100,110 140,85 Q180,70 220,90",
        "M50,130 Q90,150 130,125 Q170,110 210,135",
        "M60,165 Q100,180 140,160 Q175,150 200,170",
        "M120,40 Q135,80 150,120 Q160,160 155,200",
        "M180,30 Q190,70 195,110 Q190,150 180,190",
        "M90,60 Q95,100 100,140 Q100,170 90,200",
        "M230,60 Q235,100 230,140 Q220,170 210,200",
      ].map((d,i)=>(
        <path key={i} d={d} fill="none" stroke={GLOW} strokeWidth={1.2} opacity={0.5}
          strokeDasharray={totalLen} strokeDashoffset={interpolate(fl,[3+i*2,20+i*2],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}/>))}
    </svg>);
};

/* Synapse particles — tiny dots traveling inside brain */
const SynapseParticles:React.FC<{fl:number}>=({fl})=>{
  if(fl<8)return null;
  const op=interpolate(fl,[8,14],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(<div style={{position:"absolute",left:240,top:200,width:600,height:500,pointerEvents:"none",opacity:op}}>
    {Array.from({length:12},(_,i)=>{
      const px=150+noise2D(`sp${i}x`,fl*0.04,i)*120;
      const py=120+noise2D(`sp${i}y`,fl*0.04,i+10)*100;
      const isGold=i%3===0;
      return<div key={i} style={{position:"absolute",left:px*2,top:py*2,width:4,height:4,borderRadius:"50%",
        backgroundColor:isGold?GOLD:GLOW,opacity:0.5+Math.sin(fl*0.2+i)*0.4,
        boxShadow:`0 0 6px ${isGold?GOLD:GLOW}`}}/>;
    })}
  </div>);
};

/* Neural network web — nodes + connecting lines */
const NeuralNetwork:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const nodes=[
    {x:100,y:300},{x:200,y:180},{x:300,y:350},{x:160,y:500},
    {x:80,y:480},{x:260,y:220},{x:320,y:470},{x:140,y:350},
  ];
  const connections=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[5,6],[6,3],[7,0],[7,2]];
  const baseOp=interpolate(fl,[14,22],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={400} height={600} style={{position:"absolute",left:0,top:250,opacity:baseOp,pointerEvents:"none"}}>
      {connections.map(([a,b],i)=>{
        const linP=interpolate(fl,[14+i*0.8,20+i*0.8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
        const pulse=0.3+Math.sin(fl*0.1+i)*0.3;
        return<line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[a].x+(nodes[b].x-nodes[a].x)*linP}
          y2={nodes[a].y+(nodes[b].y-nodes[a].y)*linP}
          stroke={GLOW} strokeWidth={1} opacity={pulse}/>;
      })}
      {nodes.map((n,i)=>{
        const nP=sp(fl,14+i*1.2,fps,{stiffness:100,damping:18,mass:0.7});
        const s=interpolate(nP,[0,1],[0,1],{extrapolateRight:"clamp"});
        return<circle key={i} cx={n.x} cy={n.y} r={10*s} fill={i%2===0?GLOW:GOLD} opacity={0.7}
          style={{filter:`drop-shadow(0 0 8px ${i%2===0?GLOW:GOLD})`}}/>;
      })}
    </svg>);
};

/* Horizontal bar chart */
const BarChart:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const bars=[
    {target:300,color:SURF,y:280},{target:500,color:PRI,y:360},
    {target:200,color:GOLD,y:440},{target:700,color:GLOW,y:520},
  ];
  return(<>{bars.map((b,i)=>{
    const p=sp(fl,2+i*3,fps,{stiffness:60,damping:20,mass:1});
    const w=interpolate(p,[0,1],[0,b.target],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.1],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",left:120,top:b.y,width:w,height:50,borderRadius:6,
      backgroundColor:b.color,opacity:op*0.85,
      boxShadow:`0 0 12px ${b.color}40`}}/>;
  })}</>);
};

/* Hard drive icon */
const HardDrive:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,6,fps,{stiffness:80,damping:18,mass:1});
  const s=interpolate(p,[0,1],[0.6,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  return(
    <div style={{position:"absolute",left:700,top:350,opacity:op,transform:`scale(${s})`}}>
      <svg width={250} height={180} viewBox="0 0 125 90">
        <rect x={10} y={15} width={105} height={60} rx={8} fill="none" stroke={GLOW} strokeWidth={2}
          style={{filter:gF}}/>
        <line x1={10} y1={55} x2={115} y2={55} stroke={GLOW} strokeWidth={1} opacity={0.5}/>
        <circle cx={98} cy={70} r={5} fill="none" stroke={GOLD} strokeWidth={1.5}/>
        <circle cx={84} cy={70} r={3} fill={GOLD} opacity={0.6}/>
      </svg>
      {/* Counter inside */}
      <div style={{position:"absolute",top:20,left:30,width:180}}>
        <span style={{fontSize:64,fontFamily:INTER,fontWeight:900,color:GOLD}}>
          {Math.min(2.5,interpolate(fl,[10,22],[0,2.5],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})).toFixed(1)}
        </span>
        <div style={{fontSize:20,fontFamily:INTER,fontWeight:300,color:TXM}}>pétaoctets</div>
      </div>
    </div>);
};

/* Data stat cards */
const DataCards:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const cards=[
    {label:"Photos",val:"2.5M",d:16},
    {label:"Vidéos",val:"300K h",d:19},
    {label:"Texte",val:"4.7M livres",d:22},
  ];
  return(<>{cards.map((c,i)=>{
    const p=sp(fl,c.d,fps,{stiffness:100,damping:18,mass:0.9});
    const slideX=interpolate(p,[0,1],[200,0],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",right:80,top:620+i*120,width:200,height:85,borderRadius:12,
      backgroundColor:`${SURF}cc`,border:`1px solid ${GLOW}30`,padding:"10px 16px",
      transform:`translateX(${slideX}px)`,opacity:op,
      boxShadow:`0 0 12px ${GLOW}15`}}>
      <div style={{fontSize:14,fontFamily:INTER,fontWeight:300,color:TXM}}>{c.label}</div>
      <div style={{fontSize:28,fontFamily:INTER,fontWeight:700,color:TX}}>{c.val}</div>
    </div>;
  })}</>);
};

/* Infinity loop with traveling stroke */
const InfinityLoop:React.FC<{fl:number}>=({fl})=>{
  const totalLen=1200;
  const drawn=interpolate(fl,[2,18],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const travelOffset=(fl%60)/60*totalLen;
  const op=interpolate(fl,[2,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={500} height={250} viewBox="0 0 250 125"
      style={{position:"absolute",left:290,top:500,opacity:op,filter:gF}}>
      <path d="M62,62 C62,20 10,20 10,62 C10,105 62,105 62,62 C62,20 115,20 115,62 C115,105 62,105 62,62 M62,62 C62,20 115,20 115,62 C115,105 175,105 175,62 C175,20 115,20 115,62 C115,105 175,105 175,62 C175,20 240,20 240,62 C240,105 175,105 175,62"
        fill="none" stroke={GLOW} strokeWidth={4}
        strokeDasharray={`40 ${totalLen-40}`} strokeDashoffset={drawn>0?drawn:travelOffset}
        strokeLinecap="round"/>
    </svg>);
};

/* Lightning bolts */
const LightningBolts:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const bolts=[
    {x:180,y:480,sz:70,d:6,rot:-15},
    {x:720,y:540,sz:60,d:9,rot:20},
    {x:500,y:380,sz:80,d:12,rot:-5},
  ];
  return(<>{bolts.map((b,i)=>{
    const p=sp(fl,b.d,fps,{stiffness:150,damping:14,mass:0.8});
    const s=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
    const pulse=0.6+Math.sin(fl*0.15+i*2)*0.4;
    return(
      <svg key={i} width={b.sz} height={b.sz*1.4} viewBox="0 0 40 56"
        style={{position:"absolute",left:b.x,top:b.y,transform:`scale(${s}) rotate(${b.rot}deg)`,opacity:pulse}}>
        <polygon points="22,0 10,24 18,24 14,56 32,20 24,20" fill={GOLD}
          style={{filter:`drop-shadow(0 0 8px ${GOLD})`}}/>
      </svg>);
  })}</>);
};

/* Brain sphere (CSS 3D-like) */
const BrainSphere:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,16,fps,{stiffness:40,damping:18,mass:1.3});
  const s=interpolate(p,[0,1],[0.5,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  const rot=fl*0.8;
  return(
    <div style={{position:"absolute",left:200,top:400,width:300,height:300,borderRadius:"50%",opacity:op,
      transform:`scale(${s}) rotate(${rot}deg)`,
      background:`radial-gradient(circle at 38% 35%,${GLOW},#1060a0)`,
      boxShadow:`0 0 60px ${GLOW}50, 0 0 120px ${GLOW}20`}}>
      {/* Surface lines */}
      <svg width={300} height={300} style={{position:"absolute",inset:0}}>
        {[0.3,0.5,0.7].map((r,i)=><ellipse key={i} cx={150} cy={150} rx={150*r} ry={150}
          fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1}
          transform={`rotate(${20+i*30} 150 150)`}/>)}
      </svg>
    </div>);
};

/* ═══ SCENE 1 — "86 milliards de NEURONES" + brain outline + synapse particles ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const wX=noise2D("c1x",fl*0.012,0)*6,wY=noise2D("c1y",fl*0.01,0.5)*4;
  const wR=noise2D("c1r",fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:35,damping:18,mass:1.4});
  const oS=interpolate(oP,[0,1],[1.12,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[-40,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[12,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*300,eY=eP*-200,eB=eP*18;
  const camX=wX+eX,camY=wY+oY+eY,camZ=wZ*oS*(1+eP*0.08),camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:160,damping:14,mass:1.1});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.5,0.2,0,0],{extrapolateRight:"clamp"});
  
  const tP=sp(fl,18,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  // Counter
  const counter=Math.min(86,Math.round(interpolate(fl,[22,38],[0,86],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})));

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><DarkBg center="50% 20%"/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="NEURONES" f={fl} s="c1g" fs={200} x={-20} y={350} r={-2} c={`${GLOW}08`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <NeuralNetwork fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={GLOW} sp={0.3} sd="c1d"/>
          <BrainOutline fl={fl}/>
          <SynapseParticles fl={fl}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          {/* Lower-third text block — FIX: y >= 1300 */}
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>ton cerveau contient</span>
          </div>
          {fl>=22&&<div style={{position:"absolute",top:1380,left:80,right:80,textAlign:"center"}}>
            <span style={{fontSize:120,fontFamily:INTER,fontWeight:900,color:TX}}>{counter}</span>
            <span style={{fontSize:40,fontFamily:INTER,fontWeight:300,color:GOLD,marginLeft:12}}>milliards</span>
          </div>}
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1520,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:80,fontFamily:INTER,fontWeight:900,color:fl>=26?GLOW:TX,
              textShadow:`0 0 40px ${GLOW}60, 0 0 80px ${GLOW}30`}}>NEURONES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GLOW} sd="c1b"/></div>
      </div>
      <LightLeak progress={llP} color={GLOW}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 — "TOUT" + bar chart + hard drive + data cards ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("c2x",fl*0.01,0)*5,wY=noise2D("c2y",fl*0.008,0.5)*4;
  const wR=noise2D("c2r",fl*0.006,0.3)*0.25,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:45,damping:20,mass:1.2});
  const oS=interpolate(oP,[0,1],[1.1,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[-50,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*-300,eY=eP*200,eB=eP*16;
  const camX=wX+oX+eX,camY=wY+eY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:180,damping:13,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><DarkBg center="50% 50%"/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="2.5" f={fl} s="c2g" fs={350} x={200} y={250} r={3} c={`${GOLD}08`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <BarChart fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={PRI} sp={0.25} sd="c2d"/>
          <HardDrive fl={fl} fps={fps}/>
          <DataCards fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>ta mémoire stocke</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:140,fontFamily:INTER,fontWeight:900,
              color:fl>=26?GOLD:TX,
              textShadow:fl>=26?`0 0 40px ${GOLD}50, 0 0 80px ${GOLD}25`:"none"}}>TOUT</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={PRI} sd="c2b"/></div>
      </div>
      <LightLeak progress={llP} color={GOLD}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 — "INFINI" + infinity loop + lightning bolts + brain sphere ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("c3x",fl*0.01,0)*4,wY=noise2D("c3y",fl*0.008,0.4)*3;
  const wR=noise2D("c3r",fl*0.006,0.5)*0.2,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:30,damping:18,mass:1.5});
  const oS=interpolate(oP,[0,1],[1.08,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[50,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-16,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.4,0,0.2,1)});
  const eOp=interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const camX=wX,camY=wY+oY,camZ=wZ*oS,camB=Math.max(oB,eP>0.3?eP*6:0);

  const acP=sp(fl,24,fps,{stiffness:140,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.5,0.2,0,0],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,20,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><DarkBg center="50% 60%"/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="INFINI" f={fl} s="c3g" fs={250} x={100} y={300} r={-2} c={`${GLOW}06`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(0.5px)"}}>
          <BrainSphere fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={GLOW} sp={0.2} sd="c3d"/>
          <InfinityLoop fl={fl}/>
          <LightningBolts fl={fl} fps={fps}/>
          <div style={{position:"absolute",left:800-60,top:300-60}}>
            <ProgressRing percent={100} size={120} color={GOLD} delay={START+12}/>
          </div>
          {/* ∞ inside ring */}
          {fl>=14&&<div style={{position:"absolute",left:800-18,top:300-18}}>
            <span style={{fontSize:36,color:GOLD}}>∞</span>
          </div>}
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>son potentiel est</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:120,fontFamily:INTER,fontWeight:900,
              color:fl>=24?GLOW:TX,
              textShadow:`0 0 40px ${GLOW}50, 0 0 80px ${GLOW}25`}}>INFINI</span>
          </div></ChromaticAberration>
          <div style={{position:"absolute",top:1560,left:80,right:80,textAlign:"center"}}>
            <Typewriter text="et inexploré" delay={28} speed={2} fontSize={24} fontWeight={300}
              fontFamily={INTER} color={TXM} cursorColor={GLOW} style={{display:"inline-block",letterSpacing:"0.08em"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GLOW} sd="c3b"/></div>
      </div>
      <LightLeak progress={llP} color={GLOW}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

export const CerveauFascinant:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
