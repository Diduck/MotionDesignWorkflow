/**
 * ZeroToMillion — Golden Hustle template
 * Subject: "De 0 à millionnaire — le parcours"
 * 
 * CONTINUITY SYSTEM:
 * - Thread element: A "progress ring" that grows across ALL 3 scenes (0%→50%→100%→explode)
 * - Transformations: ring morphs from thin→thick, then explodes into coins
 * - Interactions: accent text SHAKES the ring, ring PUSHES elements aside as it grows
 * - Scene transitions: ring carries through with size/position morph
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, spring } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, TextScramble, Typewriter, CharStagger } from "../lib/toolkit";

const BG_TOP="#E8C832",BG_BOT="#1A1500",NEON="#FFE44D",TX="#FFFFFF",SURF="#4A3D10",DANGER="#D43030",GREEN="#4CAF50";
const {fontFamily:BEBAS}=loadBebas("normal",{weights:["400"],subsets:["latin"]});
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});
const nF="drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))";
const GoldBg=()=><div style={{position:"absolute",inset:0,background:`linear-gradient(180deg,${BG_TOP} 0%,${BG_BOT} 100%)`}}/>;

/* ═══════════════════════════════════════════════
   FIL ROUGE: Progress Ring that lives across ALL scenes
   Frame 0-72: 0% → 50% (small, centered)
   Frame 68-144: 50% → 85% (medium, shifts left, bars grow FROM it)
   Frame 140-216: 85% → 100% → EXPLODE into golden coins
   ═══════════════════════════════════════════════ */
const ThreadRing:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  // Global progress 0→1 across 216 frames
  const globalP=frame/216;
  
  // Ring percent: 0% → 50% (S1) → 85% (S2) → 100% (S3)
  const percent=interpolate(frame,
    [0, 30, 72, 110, 144, 170, 185],
    [0, 25, 50, 65,  85,  95,  100],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  
  // Ring size: starts 180px, grows to 350px by S2, then 500px in S3
  const ringSize=interpolate(frame,
    [0, 72, 144, 180],
    [180, 250, 400, 500],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  
  // Ring position: starts center, shifts left in S2, comes back center-high in S3
  const ringX=interpolate(frame,
    [0, 60, 80, 130, 150, 200],
    [540, 540, 300, 300, 540, 540],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  const ringY=interpolate(frame,
    [0, 60, 80, 130, 150, 200],
    [500, 500, 480, 480, 400, 400],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  
  // Ring thickness: thin → thick as it grows
  const strokeW=interpolate(frame,[0,72,144,180],[4,6,10,14],{extrapolateRight:"clamp",extrapolateLeft:"clamp"});
  
  // Ring color: gold → green (at 100%)
  const isComplete=percent>=99;
  
  // Explosion at frame ~185
  const explodeP=interpolate(frame,[185,200],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const exploded=frame>=185;
  
  // INTERACTION: ring shakes when accent text lands
  const accentFrames=[26,88,170]; // rough accent impact frames per scene
  let shakeX=0,shakeY=0;
  for(const af of accentFrames){
    const dist=frame-af;
    if(dist>=0&&dist<10){
      const decay=1-dist/10;
      shakeX+=Math.sin(dist*4)*5*decay;
      shakeY+=Math.cos(dist*5)*3*decay;
    }
  }
  
  // Opacity: fade in at start, visible throughout
  const op=interpolate(frame,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const ringOp=exploded?Math.max(0,1-explodeP*2):op;
  
  // SVG ring
  const r=ringSize/2-strokeW;
  const circumference=2*Math.PI*r;
  const dashOffset=circumference*(1-percent/100);
  
  // Background ring (track)
  const trackOp=0.15;
  
  // Percent text inside
  const countDisplay=Math.round(percent);
  
  // Explosion particles
  const particles=exploded?Array.from({length:24},(_,i)=>{
    const angle=(i/24)*Math.PI*2+noise2D(`ep${i}`,0,0)*0.5;
    const dist=explodeP*(200+i*30);
    const sz=8+i%4*6;
    return{
      x:ringX+Math.cos(angle)*dist+shakeX,
      y:ringY+Math.sin(angle)*dist+shakeY,
      size:sz*(1-explodeP*0.5),
      opacity:Math.max(0,1-explodeP*1.3),
      rotation:explodeP*(i%2===0?90:-90),
    };
  }):[];

  return(
    <div style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:10}}>
      {/* The ring itself */}
      {!exploded&&<svg width={ringSize} height={ringSize}
        style={{position:"absolute",left:ringX-ringSize/2+shakeX,top:ringY-ringSize/2+shakeY,
          opacity:ringOp,filter:isComplete?`drop-shadow(0 0 20px ${GREEN})`:nF}}>
        {/* Track */}
        <circle cx={ringSize/2} cy={ringSize/2} r={r} fill="none"
          stroke={NEON} strokeWidth={strokeW} opacity={trackOp}/>
        {/* Progress */}
        <circle cx={ringSize/2} cy={ringSize/2} r={r} fill="none"
          stroke={isComplete?GREEN:NEON} strokeWidth={strokeW}
          strokeDasharray={circumference} strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${ringSize/2} ${ringSize/2})`}
          style={{transition:"stroke 0.3s"}}/>
      </svg>}
      
      {/* Percent counter inside ring */}
      {!exploded&&frame>=8&&<div style={{position:"absolute",
        left:ringX-60+shakeX,top:ringY-40+shakeY,width:120,textAlign:"center",
        opacity:ringOp}}>
        <span style={{fontSize:Math.min(64,ringSize*0.2),fontFamily:INTER,fontWeight:900,
          color:isComplete?GREEN:TX}}>{countDisplay}</span>
        <span style={{fontSize:Math.min(32,ringSize*0.1),fontFamily:INTER,fontWeight:300,
          color:isComplete?GREEN:NEON}}>%</span>
      </div>}
      
      {/* Explosion particles (golden coins) */}
      {particles.map((p,i)=>(
        <div key={i} style={{position:"absolute",left:p.x-p.size/2,top:p.y-p.size/2,
          width:p.size,height:p.size,borderRadius:p.size>10?"50%":"3px",
          backgroundColor:i%3===0?NEON:i%3===1?"#DAA520":"#FFC107",
          opacity:p.opacity,transform:`rotate(${p.rotation}deg)`,
          boxShadow:`0 0 8px ${NEON}40`}}/>
      ))}
    </div>
  );
};

/* Silhouette that EVOLVES: S1=sitting, S2=rising, S3=standing with arms up */
const EvolvingSilhouette:React.FC<{frame:number}>=({frame})=>{
  // Posture morph: 0=sitting, 0.5=rising, 1=standing
  const posture=interpolate(frame,
    [0, 72, 100, 144, 170, 200],
    [0, 0.1, 0.4, 0.6, 0.9, 1],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  
  const op=interpolate(frame,[3,12],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const endOp=interpolate(frame,[200,214],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  
  // Head Y: sitting high → standing higher (head moves up as they stand)
  const headY=interpolate(posture,[0,0.5,1],[200,120,50]);
  // Shoulder width: hunched → wide
  const shoulderW=interpolate(posture,[0,0.5,1],[120,140,170]);
  // Arm angle: down → half → up
  const armAngle=interpolate(posture,[0,0.5,1],[60,30,-30]);
  // Leg position: folded → bent → straight
  const legBend=interpolate(posture,[0,0.5,1],[80,40,0]);
  // Body bottom Y: constant at bottom of frame
  const bodyBottom=550;
  
  // Position shifts across scenes
  const silX=interpolate(frame,
    [0, 72, 100, 144, 180],
    [600, 600, 700, 700, 540],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  const silY=interpolate(frame,
    [0, 72, 100, 144, 180],
    [350, 350, 280, 280, 180],
    {extrapolateRight:"clamp",extrapolateLeft:"clamp"}
  );
  
  const breathe=Math.sin(frame*0.04)*2;
  
  return(
    <svg width={400} height={700} viewBox="0 0 200 350"
      style={{position:"absolute",left:silX-200,top:silY,opacity:Math.min(op,endOp),
        filter:`drop-shadow(0 0 30px rgba(255,228,77,0.2))`}}>
      {/* Head */}
      <ellipse cx={100} cy={headY+breathe} rx={25} ry={30} fill="#0a0800"/>
      {/* Neon rim on head */}
      <path d={`M${100-25},${headY+10+breathe} Q${100-15},${headY-25+breathe} ${100},${headY-30+breathe} Q${100+15},${headY-25+breathe} ${100+25},${headY+10+breathe}`}
        fill="none" stroke={NEON} strokeWidth={2.5} style={{filter:nF}}/>
      {/* Body — morphs from hunched to upright */}
      <path d={`M${100-shoulderW/2},${headY+40+breathe} L${100-shoulderW/2-5},${bodyBottom-legBend} Q${100-20},${bodyBottom} ${100},${bodyBottom+10} Q${100+20},${bodyBottom} ${100+shoulderW/2+5},${bodyBottom-legBend} L${100+shoulderW/2},${headY+40+breathe}Z`}
        fill="#0a0800"/>
      {/* Left arm — angle changes */}
      <line x1={100-shoulderW/2} y1={headY+60+breathe}
        x2={100-shoulderW/2-40*Math.cos(armAngle*Math.PI/180)}
        y2={headY+60-40*Math.sin(armAngle*Math.PI/180)+breathe}
        stroke="#0a0800" strokeWidth={14} strokeLinecap="round"/>
      {/* Right arm */}
      <line x1={100+shoulderW/2} y1={headY+60+breathe}
        x2={100+shoulderW/2+40*Math.cos(armAngle*Math.PI/180)}
        y2={headY+60-40*Math.sin(armAngle*Math.PI/180)+breathe}
        stroke="#0a0800" strokeWidth={14} strokeLinecap="round"/>
      {/* Neon edge on arms when raised */}
      {posture>0.7&&<>
        <line x1={100-shoulderW/2} y1={headY+60+breathe}
          x2={100-shoulderW/2-40*Math.cos(armAngle*Math.PI/180)}
          y2={headY+60-40*Math.sin(armAngle*Math.PI/180)+breathe}
          stroke={NEON} strokeWidth={1.5} opacity={posture-0.7}/>
        <line x1={100+shoulderW/2} y1={headY+60+breathe}
          x2={100+shoulderW/2+40*Math.cos(armAngle*Math.PI/180)}
          y2={headY+60-40*Math.sin(armAngle*Math.PI/180)+breathe}
          stroke={NEON} strokeWidth={1.5} opacity={posture-0.7}/>
      </>}
    </svg>
  );
};

/* Bar chart that BUILDS progressively across S2, reacts to ring growth */
const BuildingBars:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  if(frame<72)return null; // Only appears in S2+
  const fl=Math.max(0,frame-72);
  
  const bars=[
    {target:120,label:"2020",color:SURF,d:6},
    {target:220,label:"2022",color:NEON+"80",d:10},
    {target:380,label:"2024",color:NEON+"c0",d:14},
    {target:550,label:"2026",color:NEON,d:18},
  ];
  
  // INTERACTION: bars grow faster when ring reaches certain %
  const ringBoost=interpolate(frame,[90,120],[1,1.3],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  
  // Fade out in S3 transition
  const s3Op=interpolate(frame,[138,148],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  
  return(<div style={{position:"absolute",inset:0,opacity:s3Op}}>
    {bars.map((b,i)=>{
      const p=sp(fl,b.d,fps,{stiffness:60,damping:20,mass:1});
      const h=interpolate(p,[0,1],[0,b.target*ringBoost],{extrapolateRight:"clamp"});
      const op=interpolate(p,[0,0.1],[0,1],{extrapolateRight:"clamp"});
      return<React.Fragment key={i}>
        <div style={{position:"absolute",left:500+i*120,bottom:1920-1100,width:80,height:h,
          backgroundColor:b.color,borderRadius:"6px 6px 0 0",opacity:op,
          boxShadow:`0 0 12px ${NEON}20`}}/>
        <div style={{position:"absolute",left:500+i*120,top:1110,width:80,textAlign:"center",opacity:op*0.6}}>
          <span style={{fontSize:14,fontFamily:INTER,fontWeight:300,color:TX}}>{b.label}</span>
        </div>
      </React.Fragment>;
    })}
  </div>);
};

/* Floating coins that appear when ring > 70% and multiply */
const FloatingCoins:React.FC<{frame:number}>=({frame})=>{
  const ringPercent=interpolate(frame,[0,30,72,110,144,170,185],[0,25,50,65,85,95,100],{extrapolateRight:"clamp",extrapolateLeft:"clamp"});
  if(ringPercent<40)return null;
  
  const coinCount=Math.floor(interpolate(ringPercent,[40,100],[2,12],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}));
  const coins=Array.from({length:coinCount},(_,i)=>{
    const baseX=200+noise2D(`cx${i}`,0,i)*350;
    const baseY=600+noise2D(`cy${i}`,0,i+10)*400;
    const floatY=Math.sin(frame*0.06+i*1.5)*8;
    const floatX=Math.cos(frame*0.04+i*2)*5;
    const sz=16+i%3*8;
    const entryOp=interpolate(ringPercent,[40+i*5,50+i*5],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
    return{x:baseX+floatX,y:baseY+floatY,size:sz,opacity:entryOp*0.5};
  });
  
  return(<>{coins.map((c,i)=>(
    <div key={i} style={{position:"absolute",left:c.x,top:c.y,width:c.size,height:c.size,
      borderRadius:"50%",backgroundColor:NEON,opacity:c.opacity,
      boxShadow:`0 0 6px ${NEON}30`}}/>
  ))}</>);
};

/* ═══ SCENE 1 — "0€" → The start, small ring, sitting silhouette ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END+4)return null;const fl=frame;
  const wX=noise2D("z1x",fl*0.012,0)*6,wY=noise2D("z1y",fl*0.01,0.5)*4;
  const wR=noise2D("z1r",fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:40,damping:18,mass:1.3});
  const oS=interpolate(oP,[0,1],[1.12,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[-40,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[12,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-6,END+4],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eB=eP*14;
  const skD=Math.max(0,1-(fl-26)/8),skX=fl>=26?Math.sin(fl*3.5)*8*skD:0;
  const camX=wX+skX,camY=wY+oY,camZ=wZ*oS,camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:180,damping:12,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,18,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="0€" f={fl} s="z1g" fs={500} x={50} y={300} r={-4} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <Dots f={fl} n={8} c={NEON} sp={0.3} sd="z1d"/>
          {/* Empty wallet icon — the STARTING POINT. Draws on, then SHRINKS as ring starts growing */}
          <svg width={200} height={200} viewBox="0 0 100 100" style={{position:"absolute",left:200,top:400,
            transform:`scale(${interpolate(fl,[20,40],[1,0.7],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})})`,
            opacity:interpolate(fl,[35,50],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}}>
            <rect x={15} y={25} width={70} height={50} rx={6} fill="none" stroke={NEON} strokeWidth={3}
              style={{filter:nF}} strokeDasharray={300}
              strokeDashoffset={interpolate(fl,[4,16],[300,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}/>
            <circle cx={70} cy={50} r={8} fill="none" stroke={NEON} strokeWidth={2}/>
            {/* X through wallet = empty */}
            <line x1={25} y1={30} x2={75} y2={70} stroke={DANGER} strokeWidth={2}
              opacity={interpolate(fl,[12,18],[0,0.6],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}/>
          </svg>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.12em"}}>tu commences à</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:150,fontFamily:BEBAS,color:fl>=26?NEON:TX,
              textShadow:fl>=26?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>ZÉRO</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="z1b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 — "CROISSANCE" — ring grows, bars build FROM the ring, silhouette rises ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-4||frame>END+4)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("z2x",fl*0.01,0)*5,wY=noise2D("z2y",fl*0.008,0.5)*4;
  const wR=noise2D("z2r",fl*0.006,0.3)*0.25,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:50,damping:20,mass:1.2});
  const oS=interpolate(oP,[0,1],[1.1,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[60,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-6,END+4],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eB=eP*14;
  const skD=Math.max(0,1-(fl-20)/10),skX=fl>=20?Math.sin(fl*3.8)*7*skD:0;
  const camX=wX+oX+skX,camY=wY,camZ=wZ*oS,camB=Math.max(oB,eB);

  const acP=sp(fl,20,fps,{stiffness:200,damping:13,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,14,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="50%" f={fl} s="z2g" fs={350} x={300} y={250} r={3} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.25} sd="z2d"/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:24,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.15em",opacity:0.7}}>la clé c&apos;est la</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1380,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <SplitReveal text="CROISSANCE" delay={20} fontSize={110} fontWeight={900} fontFamily={BEBAS}
              color={fl>=20?NEON:TX} style={{textShadow:fl>=20?`0 0 50px ${NEON}50`:"none"}}/>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="z2b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 — "MILLIONNAIRE" — ring hits 100%, EXPLODES, silhouette triumphant ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-4||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("z3x",fl*0.01,0)*4,wY=noise2D("z3y",fl*0.008,0.4)*3;
  const wR=noise2D("z3r",fl*0.006,0.5)*0.2,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:30,damping:18,mass:1.5});
  const oS=interpolate(oP,[0,1],[1.08,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[50,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-16,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.4,0,0.2,1)});
  const eOp=interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const skD=Math.max(0,1-(fl-30)/10),skX=fl>=30?Math.sin(fl*3.3)*9*skD:0;
  const camX=wX+skX,camY=wY+oY,camZ=wZ*oS,camB=Math.max(oB,eP>0.3?eP*6:0);

  const acP=sp(fl,30,fps,{stiffness:160,damping:12,mass:1.2});
  const acScale=interpolate(acP,[0,1],[2.2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[12,4,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.8,0.3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,24,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="$1M" f={fl} s="z3g" fs={400} x={100} y={250} r={-2} c="rgba(0,0,0,0.05)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.2} sd="z3d"/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.1em"}}>tu deviens</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:130,fontFamily:BEBAS,color:fl>=30?GREEN:TX,
              textShadow:fl>=30?`0 0 50px ${GREEN}50, 0 0 100px ${GREEN}25`:"none"}}>MILLIONNAIRE</span>
          </div></ChromaticAberration>
          <div style={{position:"absolute",top:1580,left:80,right:80,textAlign:"center"}}>
            <Typewriter text="le parcours commence maintenant" delay={34} speed={2} fontSize={22} fontWeight={300}
              fontFamily={INTER} color={TX} cursorColor={NEON} style={{display:"inline-block",letterSpacing:"0.06em"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GREEN} sd="z3b"/></div>
      </div>
      <LightLeak progress={llP} color={GREEN}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ MAIN — Thread elements live ABOVE scenes ═══ */
export const ZeroToMillion:React.FC=()=>{
  const f=useCurrentFrame();const{fps}=useVideoConfig();
  return(
    <AbsoluteFill style={{backgroundColor:"#1A1500"}}>
      <Scene1 frame={f} fps={fps}/>
      <Scene2 frame={f} fps={fps}/>
      <Scene3 frame={f} fps={fps}/>
      {/* THREAD ELEMENTS — live across all scenes, ABOVE scene content */}
      <EvolvingSilhouette frame={f}/>
      <BuildingBars frame={f} fps={fps}/>
      <FloatingCoins frame={f}/>
      <ThreadRing frame={f} fps={fps}/>
    </AbsoluteFill>
  );
};
