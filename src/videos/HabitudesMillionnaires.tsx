/**
 * HabitudesMillionnaires — Golden Hustle template
 * Subject: "5 habitudes des millionnaires — ils lisent 1h par jour"
 * SAME template as ErreursInvestisseurs (iter1) but COMPLETELY different content
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, TextScramble, Typewriter } from "../lib/toolkit";
import { AnimatedImage, ProgressRing } from "../lib/visuals";

const BG_TOP="#E8C832",BG_BOT="#1A1500",NEON="#FFE44D",TX="#FFFFFF",TX_ALT="#F5D442",SURF="#4A3D10",DANGER="#D43030";
const {fontFamily:BEBAS}=loadBebas("normal",{weights:["400"],subsets:["latin"]});
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});
const nF="drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))";
const GoldBg=()=><div style={{position:"absolute",inset:0,background:`linear-gradient(180deg,${BG_TOP} 0%,${BG_BOT} 100%)`}}/>;

/* Book stack — 5 books stacked, neon outline */
const BookStack:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const books=[
    {y:0,w:200,h:30,color:"#8B6914",d:3},
    {y:35,w:220,h:35,color:"#6B4C0A",d:5},
    {y:75,w:180,h:28,color:"#A07B1A",d:7},
    {y:108,w:230,h:40,color:"#5A3D0A",d:9},
    {y:153,w:200,h:32,color:"#9A7015",d:11},
  ];
  return(
    <div style={{position:"absolute",left:400,top:250,width:240,height:200}}>
      {books.map((b,i)=>{
        const p=sp(fl,b.d,fps,{stiffness:120,damping:14,mass:0.7});
        const slideY=interpolate(p,[0,1],[-30-i*10,0],{extrapolateRight:"clamp"});
        const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
        return<div key={i} style={{position:"absolute",left:120-b.w/2,top:b.y+slideY,width:b.w,height:b.h,
          backgroundColor:b.color,borderRadius:3,opacity:op,
          border:`1.5px solid ${NEON}30`,boxShadow:`0 2px 8px rgba(0,0,0,0.3)`}}>
          {/* Spine line */}
          <div style={{position:"absolute",left:8,top:0,bottom:0,width:1,backgroundColor:`${NEON}25`}}/>
        </div>;
      })}
    </div>);
};

/* Clock icon with hands — reads "1:00" */
const ClockIcon:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,14,fps,{stiffness:80,damping:16,mass:1});
  const s=interpolate(p,[0,1],[0.4,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  const handAngle=interpolate(fl,[14,30],[-90,270],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={200} height={200} viewBox="0 0 100 100"
      style={{position:"absolute",left:120,top:500,opacity:op,transform:`scale(${s})`}}>
      <circle cx={50} cy={50} r={45} fill="none" stroke={NEON} strokeWidth={3} style={{filter:nF}}/>
      {/* Hour marks */}
      {Array.from({length:12},(_,i)=>{
        const angle=(i/12)*Math.PI*2-Math.PI/2;
        const x1=50+Math.cos(angle)*38,y1=50+Math.sin(angle)*38;
        const x2=50+Math.cos(angle)*42,y2=50+Math.sin(angle)*42;
        return<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NEON} strokeWidth={1.5} opacity={0.5}/>;
      })}
      {/* Hour hand pointing to 1 */}
      <line x1={50} y1={50} x2={50+Math.cos(Math.PI*2/12-Math.PI/2)*25} y2={50+Math.sin(Math.PI*2/12-Math.PI/2)*25}
        stroke={TX} strokeWidth={3} strokeLinecap="round"/>
      {/* Minute hand animating */}
      <line x1={50} y1={50} x2={50+Math.cos(handAngle*Math.PI/180)*35} y2={50+Math.sin(handAngle*Math.PI/180)*35}
        stroke={NEON} strokeWidth={2} strokeLinecap="round"/>
      <circle cx={50} cy={50} r={3} fill={NEON}/>
    </svg>);
};

/* Standing silhouette — reading pose, book in hand */
const ReadingSilhouette:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:30,damping:16,mass:1.4});
  const slideY=interpolate(p,[0,1],[300,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.12],[0,1],{extrapolateRight:"clamp"});
  const breathe=1+Math.sin(fl*0.04)*0.004;
  return(
    <div style={{position:"absolute",left:580,top:200+slideY,opacity:op,transform:`scaleY(${breathe})`}}>
      <svg width={380} height={1100} viewBox="0 0 190 550">
        {/* Body */}
        <ellipse cx={95} cy={35} rx={28} ry={35} fill="#0a0800"/>
        <path d="M60,75 L52,250 Q48,350 55,450 L62,550 H128 L135,450 Q142,350 138,250 L130,75Z" fill="#0a0800"/>
        {/* Arms holding book */}
        <path d="M60,120 Q40,150 45,180 L75,175 Q80,160 75,140" fill="#0a0800"/>
        <path d="M130,120 Q150,150 145,180 L115,175 Q110,160 115,140" fill="#0a0800"/>
        {/* Book in hands */}
        <rect x={55} y={165} width={80} height={50} rx={3} fill={NEON} opacity={0.6}/>
        <line x1={95} y1={165} x2={95} y2={215} stroke="#0a0800" strokeWidth={1}/>
        {/* Neon rim */}
        <path d="M60,75 Q70,40 95,0 Q120,40 130,75" fill="none" stroke={NEON} strokeWidth={3} style={{filter:nF}}/>
        <line x1={48} y1={120} x2={60} y2={75} stroke={NEON} strokeWidth={1.5} opacity={0.4}/>
        <line x1={142} y1={120} x2={130} y2={75} stroke={NEON} strokeWidth={1.5} opacity={0.4}/>
      </svg>
    </div>);
};

/* Meditation silhouette — cross-legged, eyes closed */
const MeditationSilhouette:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:35,damping:18,mass:1.3});
  const s=interpolate(p,[0,1],[0.7,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const pulse=0.97+Math.sin(fl*0.05)*0.03;
  return(
    <div style={{position:"absolute",left:280,top:250,opacity:op,transform:`scale(${s*pulse})`}}>
      <svg width={520} height={700} viewBox="0 0 260 350">
        {/* Head */}
        <ellipse cx={130} cy={40} rx={30} ry={38} fill="#0a0800"/>
        {/* Body — cross-legged */}
        <path d="M85,80 L80,180 Q70,220 60,250 L200,250 Q190,220 180,180 L175,80Z" fill="#0a0800"/>
        {/* Crossed legs */}
        <path d="M60,250 Q80,280 130,290 Q180,280 200,250 L200,300 Q170,330 130,340 Q90,330 60,300Z" fill="#0a0800"/>
        {/* Arms on knees (mudra) */}
        <path d="M80,150 Q50,180 40,220 Q35,240 50,245" fill="none" stroke="#0a0800" strokeWidth={12}/>
        <path d="M180,150 Q210,180 220,220 Q225,240 210,245" fill="none" stroke="#0a0800" strokeWidth={12}/>
        {/* Glow aura around */}
        <ellipse cx={130} cy={180} rx={140} ry={170} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.2}
          style={{filter:"drop-shadow(0 0 20px #FFE44D)"}}/>
        {/* Neon rim */}
        <path d="M85,80 Q95,50 130,2 Q165,50 175,80" fill="none" stroke={NEON} strokeWidth={3} style={{filter:nF}}/>
      </svg>
    </div>);
};

/* Alarm clock icon — wake up early */
const AlarmIcon:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,8,fps,{stiffness:100,damping:14,mass:0.8});
  const s=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
  const ring=Math.sin(fl*0.3)*3;
  return(
    <svg width={150} height={150} viewBox="0 0 75 75" style={{position:"absolute",left:750,top:400,
      transform:`scale(${s}) rotate(${ring}deg)`}}>
      <circle cx={37} cy={42} r={28} fill="none" stroke={NEON} strokeWidth={2.5} style={{filter:nF}}/>
      <line x1={37} y1={42} x2={37} y2={25} stroke={TX} strokeWidth={2} strokeLinecap="round"/>
      <line x1={37} y1={42} x2={48} y2={42} stroke={NEON} strokeWidth={1.5} strokeLinecap="round"/>
      {/* Bell tops */}
      <line x1={15} y1={18} x2={25} y2={25} stroke={NEON} strokeWidth={2}/>
      <line x1={59} y1={18} x2={49} y2={25} stroke={NEON} strokeWidth={2}/>
      <circle cx={15} cy={16} r={4} fill="none" stroke={NEON} strokeWidth={1.5}/>
      <circle cx={59} cy={16} r={4} fill="none" stroke={NEON} strokeWidth={1.5}/>
    </svg>);
};

/* 5 numbered habit cards — staggered vertically (MÉDIANE) */
const HabitCards:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const habits=[
    {n:1,label:"Lire",y:550,d:12},
    {n:2,label:"Sport",y:680,d:15},
    {n:3,label:"Méditer",y:810,d:18},
    {n:4,label:"Réseau",y:940,d:21},
    {n:5,label:"5h AM",y:1070,d:24},
  ];
  return(<>{habits.map((h,i)=>{
    const p=sp(fl,h.d,fps,{stiffness:120,damping:14,mass:0.8});
    const isLeft=i%2===0;
    const slideX=interpolate(p,[0,1],[isLeft?-200:200,0],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",left:isLeft?120:600,top:h.y,
      width:360,height:100,borderRadius:12,backgroundColor:"rgba(10,8,0,0.3)",
      border:`2px solid ${NEON}40`,padding:"12px 20px",
      transform:`translateX(${slideX}px)`,opacity:op,
      display:"flex",alignItems:"center",gap:16,
      boxShadow:`0 0 16px ${NEON}15`}}>
      <div style={{width:50,height:50,borderRadius:"50%",backgroundColor:NEON,
        display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:24,fontFamily:INTER,fontWeight:900,color:"#0a0800"}}>{h.n}</span>
      </div>
      <span style={{fontSize:28,fontFamily:BEBAS,color:TX_ALT,letterSpacing:"0.05em"}}>{h.label}</span>
    </div>;
  })}</>);
};

/* ═══ SCENE 1 — "LISENT 1h/jour" + book stack + clock + reading silhouette ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const wX=noise2D("h1x",fl*0.012,0)*6,wY=noise2D("h1y",fl*0.01,0.5)*4;
  const wR=noise2D("h1r",fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:40,damping:18,mass:1.3});
  const oS=interpolate(oP,[0,1],[1.12,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[-40,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[12,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*350,eB=eP*18;
  const skD=Math.max(0,1-(fl-26)/8),skX=fl>=26?Math.sin(fl*3.5)*8*skD:0;
  const camX=wX+oX+eX+skX,camY=wY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:180,damping:12,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="1H" f={fl} s="h1g" fs={400} x={50} y={350} r={-3} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <BookStack fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={NEON} sp={0.3} sd="h1d"/>
          <ReadingSilhouette fl={fl} fps={fps}/>
          <ClockIcon fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.12em"}}>ils lisent</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:150,fontFamily:BEBAS,color:fl>=26?NEON:TX,
              textShadow:fl>=26?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>1H/JOUR</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="h1b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 — "5 HABITUDES" + 5 cards staggered + meditation silhouette + alarm ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("h2x",fl*0.01,0)*5,wY=noise2D("h2y",fl*0.008,0.5)*4;
  const wR=noise2D("h2r",fl*0.006,0.3)*0.25,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:50,damping:20,mass:1.2});
  const oS=interpolate(oP,[0,1],[1.1,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[60,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*-300,eB=eP*16;
  const skD=Math.max(0,1-(fl-20)/10),skX=fl>=20?Math.sin(fl*3.8)*7*skD:0;
  const camX=wX+oX+eX+skX,camY=wY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,20,fps,{stiffness:200,damping:13,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,8,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="5" f={fl} s="h2g" fs={500} x={300} y={200} r={3} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <MeditationSilhouette fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.25} sd="h2d"/>
          <HabitCards fl={fl} fps={fps}/>
          <AlarmIcon fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:24,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.15em",opacity:0.7}}>voici les</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1380,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:100,fontFamily:BEBAS,color:fl>=20?NEON:TX,
              textShadow:fl>=20?`0 0 50px ${NEON}50`:"none"}}>5 HABITUDES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="h2b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 — "DEVENIR RICHE" + planet-3d image + ProgressRing ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("h3x",fl*0.01,0)*4,wY=noise2D("h3y",fl*0.008,0.4)*3;
  const wR=noise2D("h3r",fl*0.006,0.5)*0.2,wZ=1+Math.sin(fl*0.04)*0.002;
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
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.5,0.2,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,20,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="RICHE" f={fl} s="h3g" fs={280} x={100} y={300} r={-2} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.2} sd="h3d"/>
          {/* Hero image — planet-3d as metaphor for "reaching the top" — spans HAUTE+MÉDIANE */}
          <div style={{position:"absolute",left:190,top:200,width:700,height:800,filter:"sepia(0.5) saturate(1.5) contrast(1.1)",borderRadius:8,overflow:"hidden"}}>
            <AnimatedImage src="generated/planet-3d.png" entrance="scale-rotate" width={700} height={800}
              delay={START+4} exitFrame={END-12} exitDuration={10} objectFit="cover"/>
          </div>
          {/* ProgressRing at 100% — goal achieved */}
          <div style={{position:"absolute",left:750,top:500}}>
            <ProgressRing percent={100} size={180} color={NEON} delay={START+10}/>
          </div>
          {/* Trophy icon at right bottom */}
          <svg width={120} height={140} viewBox="0 0 60 70" style={{position:"absolute",left:780,top:750}}>
            {fl>=16&&<g opacity={interpolate(fl,[16,22],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}>
              <path d="M20,5 L40,5 L38,30 Q30,40 22,30Z" fill="none" stroke={NEON} strokeWidth={2} style={{filter:nF}}/>
              <path d="M15,5 Q5,10 8,25 Q12,30 20,28" fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.6}/>
              <path d="M45,5 Q55,10 52,25 Q48,30 40,28" fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.6}/>
              <rect x={25} y={38} width={10} height={12} fill="none" stroke={NEON} strokeWidth={1.5}/>
              <rect x={18} y={50} width={24} height={6} rx={2} fill="none" stroke={NEON} strokeWidth={1.5}/>
            </g>}
          </svg>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.1em"}}>la recette pour</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1400,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <TextScramble text="DEVENIR RICHE" delay={24} fontSize={100} fontWeight={900} fontFamily={BEBAS}
              color={fl>=24?NEON:TX} style={{textShadow:fl>=24?`0 0 40px ${NEON}50`:"none"}}/>
          </div></ChromaticAberration>
          <div style={{position:"absolute",top:1560,left:80,right:80,textAlign:"center"}}>
            <Typewriter text="commence maintenant" delay={28} speed={2} fontSize={24} fontWeight={300}
              fontFamily={INTER} color={TX} cursorColor={NEON} style={{display:"inline-block",letterSpacing:"0.06em"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="h3b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

export const HabitudesMillionnaires:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG_BOT}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
