/**
 * ErreursInvestisseurs — Golden Hustle template
 * Sujet: "90% des investisseurs échouent"
 * Generated from storyboard: erreurs-investisseurs.json
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, Typewriter } from "../lib/toolkit";
import { ProgressRing, IconWarning } from "../lib/visuals";

const BG_TOP="#E8C832",BG_BOT="#1A1500",NEON="#FFE44D",TX="#FFFFFF",TX_ALT="#F5D442";
const DANGER="#D43030",GREEN="#4CAF50";
const {fontFamily:BEBAS}=loadBebas("normal",{weights:["400"],subsets:["latin"]});
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});
const nF="drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))";

const GoldBg=()=><div style={{position:"absolute",inset:0,background:`linear-gradient(180deg,${BG_TOP} 0%,${BG_BOT} 100%)`}}/>;

/* Stock crash line — SVG path animated via dashOffset */
const StockLine:React.FC<{fl:number}>=({fl})=>{
  const totalLen=2000;
  const drawn=interpolate(fl,[3,23],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const op=interpolate(fl,[3,7],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const waveY=Math.sin(fl*0.03)*4;
  return(
    <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none",opacity:op,transform:`translateY(${waveY}px)`}}>
      <path d="M80,300 L250,350 L380,280 L500,480 L650,420 L780,680 L950,950"
        fill="none" stroke={DANGER} strokeWidth={3} strokeLinecap="round"
        strokeDasharray={totalLen} strokeDashoffset={drawn}
        style={{filter:`drop-shadow(0 0 8px ${DANGER})`}}/>
    </svg>);
};

/* Hourglass — simplified neon outline */
const Hourglass:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,28,fps,{stiffness:80,damping:16,mass:1});
  const s=interpolate(p,[0,1],[0.5,1]);
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  // Sand particles
  const sandY=(fl*2)%40;
  return(
    <div style={{position:"absolute",left:850,top:650,opacity:op,transform:`scale(${s})`}}>
      <svg width={120} height={160} viewBox="0 0 60 80">
        <polygon points="5,0 55,0 30,35" fill="none" stroke={NEON} strokeWidth={2} style={{filter:nF}}/>
        <polygon points="5,80 55,80 30,45" fill="none" stroke={NEON} strokeWidth={2} style={{filter:nF}}/>
        {/* Sand falling */}
        <circle cx={30} cy={35+sandY*0.5} r={1.5} fill={NEON} opacity={0.6}/>
        <circle cx={28} cy={32+sandY*0.7} r={1} fill={NEON} opacity={0.4}/>
      </svg>
    </div>);
};

/* Thinker silhouette — seated pose, chin on fist */
const ThinkerSilhouette:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:35,damping:18,mass:1.3});
  const s=interpolate(p,[0,1],[0.85,1]);
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  const breathe=1+Math.sin(fl*0.04)*0.005;
  return(
    <div style={{position:"absolute",left:330,top:300,opacity:op,transform:`scale(${s}) scaleY(${breathe})`}}>
      <svg width={420} height={1100} viewBox="0 0 210 550">
        {/* Seated body */}
        <path d="M80,120 Q70,200 75,300 L60,400 Q50,420 80,430 L80,550 H130 L130,430 Q160,420 150,400 L135,300 Q140,200 130,120Z" fill="#0a0800"/>
        {/* Head */}
        <ellipse cx={105} cy={70} rx={35} ry={42} fill="#0a0800"/>
        {/* Arm to chin (thinker) */}
        <path d="M130,180 Q150,160 145,130 Q140,100 120,85" fill="none" stroke="#0a0800" strokeWidth={18} strokeLinecap="round"/>
        {/* Fist at chin */}
        <circle cx={122} cy={88} r={12} fill="#0a0800"/>
        {/* Neon rim-light */}
        <path d="M80,120 Q70,80 105,28 Q140,80 130,120" fill="none" stroke={NEON} strokeWidth={3} style={{filter:nF}}/>
        <line x1={55} y1={160} x2={80} y2={120} stroke={NEON} strokeWidth={2} opacity={0.5}/>
        <line x1={155} y1={160} x2={130} y2={120} stroke={NEON} strokeWidth={2} opacity={0.5}/>
        {/* Knee glow */}
        <ellipse cx={80} cy={430} rx={15} ry={8} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.3}/>
        <ellipse cx={130} cy={430} rx={15} ry={8} fill="none" stroke={NEON} strokeWidth={1.5} opacity={0.3}/>
      </svg>
    </div>);
};

/* Neon question marks — floating around the thinker */
const QuestionMarks:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const marks=[
    {x:200,y:250,sz:80,d:4,phase:0},
    {x:700,y:200,sz:60,d:7,phase:1.5},
    {x:750,y:500,sz:50,d:10,phase:3},
  ];
  return(<>{marks.map((m,i)=>{
    const p=sp(fl,m.d,fps,{stiffness:100,damping:16,mass:0.8});
    const drawn=interpolate(p,[0,1],[200,0],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
    const floatY=Math.sin(fl*0.06+m.phase)*6;
    return(
      <svg key={i} width={m.sz} height={m.sz*1.3} viewBox="0 0 40 52"
        style={{position:"absolute",left:m.x,top:m.y+floatY,opacity:op}}>
        <path d="M12,8 Q12,2 20,2 Q28,2 28,10 Q28,18 20,22 L20,32"
          fill="none" stroke={NEON} strokeWidth={3} strokeLinecap="round"
          strokeDasharray={200} strokeDashoffset={drawn}
          style={{filter:"drop-shadow(0 0 6px #FFE44D)"}}/>
        <circle cx={20} cy={42} r={3} fill={NEON} opacity={drawn<10?1:0}/>
      </svg>);
  })}</>);
};

/* Confident standing silhouette — arms crossed */
const ConfidentSilhouette:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:30,damping:16,mass:1.4});
  const slideX=interpolate(p,[0,1],[400,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  return(
    <div style={{position:"absolute",left:100,top:200,opacity:op,transform:`translateX(${slideX}px)`}}>
      <svg width={440} height={1250} viewBox="0 0 220 625">
        <ellipse cx={110} cy={40} rx={30} ry={38} fill="#0a0800"/>
        <path d="M65,80 L55,250 Q50,350 58,450 L68,625 H152 L162,450 Q170,350 165,250 L155,80Z" fill="#0a0800"/>
        {/* Crossed arms */}
        <path d="M55,150 Q80,180 120,160 Q160,180 165,150" fill="#0a0800" stroke="#0a0800" strokeWidth={8}/>
        {/* Wide stance feet */}
        <line x1={68} y1={620} x2={40} y2={625} stroke={NEON} strokeWidth={3}/>
        <line x1={152} y1={620} x2={180} y2={625} stroke={NEON} strokeWidth={3}/>
        {/* Strong neon rim */}
        <path d="M65,80 Q80,50 110,2 Q140,50 155,80" fill="none" stroke={NEON} strokeWidth={4} style={{filter:nF}}/>
        <path d="M55,150 Q80,180 120,160 Q160,180 165,150" fill="none" stroke={NEON} strokeWidth={2.5} style={{filter:"drop-shadow(0 0 8px #FFE44D)"}}/>
        <line x1={85} y1={300} x2={72} y2={620} stroke={NEON} strokeWidth={1.5} opacity={0.35}/>
        <line x1={135} y1={300} x2={148} y2={620} stroke={NEON} strokeWidth={1.5} opacity={0.35}/>
      </svg>
    </div>);
};

/* Green trend line — rising from bottom-left to upper-right */
const GreenTrend:React.FC<{fl:number}>=({fl})=>{
  const totalLen=2000;
  const drawn=interpolate(fl,[4,24],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const op=interpolate(fl,[4,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none",opacity:op}}>
      <path d="M100,1400 L300,1200 L500,900 L700,600 L900,300"
        fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round"
        strokeDasharray={totalLen} strokeDashoffset={drawn}
        style={{filter:`drop-shadow(0 0 8px ${GREEN})`}}/>
    </svg>);
};

/* Small rule cards (120px) */
const RuleCard:React.FC<{n:number;x:number;y:number;fl:number;fps:number;d:number}>=({n,x,y,fl,fps,d})=>{
  const p=sp(fl,d,fps,{stiffness:120,damping:16,mass:0.8});
  const s=interpolate(p,[0,1],[0.4,1],{easing:eOutBack});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  return(
    <div style={{position:"absolute",left:x,top:y,width:120,height:120,borderRadius:12,border:`3px solid ${NEON}`,
      transform:`scale(${s})`,opacity:op,backgroundColor:"rgba(10,8,0,0.25)",
      display:"flex",alignItems:"center",justifyContent:"center",
      boxShadow:`0 0 16px rgba(255,228,77,0.25)`}}>
      <span style={{fontSize:48,fontFamily:INTER,fontWeight:800,color:TX}}>{n}</span>
    </div>);
};

/* ═══ SCENE 1 — Hook: "90% ÉCHOUENT" + crash line + ProgressRing ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const wX=noise2D("e1x",fl*0.014,0)*6,wY=noise2D("e1y",fl*0.012,0.5)*5;
  const wR=noise2D("e1r",fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:40,damping:16,mass:1.5});
  const oS=interpolate(oP,[0,1],[1.15,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[40,0],{extrapolateRight:"clamp",easing:eOut});
  const oY=interpolate(oP,[0,1],[-30,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[12,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*-350,eYe=eP*200,eB=eP*20;
  const IMP=16,skD=Math.max(0,1-(fl-IMP)/8);
  const skX=fl>=IMP?Math.sin(fl*3.5)*9*skD:0,skY=fl>=IMP?Math.cos(fl*4.5)*6*skD:0;
  const camX=wX+oX+eX+skX,camY=wY+oY+eYe+skY,camZ=wZ*oS*(1+eP*0.08),camB=Math.max(oB,eB);

  const acP=sp(fl,16,fps,{stiffness:180,damping:12,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const cFlash=interpolate(fl,[16,19],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  const tP=sp(fl,12,fps,{stiffness:100,damping:22,mass:0.9});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const tSlide=interpolate(tP,[0,1],[15,0],{extrapolateRight:"clamp",easing:eOut});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="90%" f={fl} s="e1g" fs={350} x={100} y={400} r={-4} c={`${DANGER}06`} fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}>
            {Array.from({length:13},(_,i)=><line key={i} x1={i*89} y1={0} x2={i*89} y2={1920} stroke={TX} strokeWidth={0.5} opacity={0.03}/>)}
          </svg>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={NEON} sp={0.3} sd="e1d"/>
          <StockLine fl={fl}/>
          <div style={{position:"absolute",left:540-190,top:520-190}}>
            <ProgressRing percent={90} size={380} color={DANGER} delay={5}/>
          </div>
          {/* Counter inside ring */}
          {fl>=8&&<div style={{position:"absolute",left:540-80,top:520-50,textAlign:"center",width:160}}>
            <span style={{fontSize:96,fontFamily:INTER,fontWeight:900,color:TX}}>{Math.min(90,Math.round(interpolate(fl,[8,20],[0,90],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})))}</span>
            <span style={{fontSize:48,fontFamily:INTER,fontWeight:700,color:NEON,marginLeft:4}}>%</span>
          </div>}
          <div style={{position:"absolute",left:140,top:420}}>
            <IconWarning size={100} color={DANGER} delay={20}/>
          </div>
          <Hourglass fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:780,left:80,right:80,textAlign:"center",opacity:tOp,transform:`translateY(${tSlide}px)`}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.12em"}}>des investisseurs</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:850,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:140,fontFamily:BEBAS,color:cFlash<1?TX:NEON,
              textShadow:cFlash>=1?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>ÉCHOUENT</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="e1b"/></div>
      </div>
      <LightLeak progress={llP} color={DANGER}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 — "La PEUR de perdre" + thinker silhouette + question marks ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("e2x",fl*0.012,0)*5,wY=noise2D("e2y",fl*0.01,0.5)*4;
  const wR=noise2D("e2r",fl*0.008,0.3)*0.25,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:50,damping:20,mass:1.2});
  const oS=interpolate(oP,[0,1],[1.1,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[-60,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*300,eY=eP*-200,eB=eP*18;
  const IMP=20,skD=Math.max(0,1-(fl-IMP)/10);
  const skX=fl>=IMP?Math.sin(fl*3.8)*7*skD:0;
  const camX=wX+oX+eX+skX,camY=wY+eY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,20,fps,{stiffness:200,damping:13,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2.2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"});
  const cFlash=interpolate(fl,[20,23],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  const tagP=sp(fl,10,fps,{stiffness:80,damping:22,mass:1});
  const tagOp=interpolate(tagP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const laP=sp(fl,14,fps,{stiffness:90,damping:22,mass:0.9});
  const laOp=interpolate(laP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const supP=sp(fl,25,fps,{stiffness:70,damping:22,mass:1});
  const supOp=interpolate(supP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="PEUR" f={fl} s="e2g" fs={280} x={-30} y={300} r={3} c="rgba(0,0,0,0.06)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(0.5px)"}}>
          <ThinkerSilhouette fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.25} sd="e2d"/>
          <QuestionMarks fl={fl} fps={fps}/>
          {/* Wallet icon at right */}
          <svg width={90} height={90} viewBox="0 0 45 45" style={{position:"absolute",left:800,top:380}}>
            {fl>=30&&<g opacity={interpolate(fl,[30,38],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}>
              <rect x={5} y={10} width={35} height={25} rx={3} fill="none" stroke={NEON} strokeWidth={2}
                style={{filter:"drop-shadow(0 0 4px #FFE44D)"}}/>
              <circle cx={33} cy={22} r={4} fill="none" stroke={NEON} strokeWidth={1.5}/>
              <line x1={5} y1={16} x2={40} y2={16} stroke={NEON} strokeWidth={1} opacity={0.5}/>
            </g>}
          </svg>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1350,left:80,right:80,textAlign:"center",opacity:tagOp}}>
            <span style={{fontSize:24,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.15em",opacity:0.6}}>1ère erreur</span>
          </div>
          <div style={{position:"absolute",top:1380,left:80,right:80,textAlign:"center",opacity:laOp}}>
            <span style={{fontSize:72,fontFamily:INTER,fontWeight:300,color:TX}}>La</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:160,fontFamily:BEBAS,color:cFlash<1?TX:NEON,
              textShadow:cFlash>=1?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>PEUR</span>
          </div></ChromaticAberration>
          <div style={{position:"absolute",top:1580,left:80,right:80,textAlign:"center",opacity:supOp*0.7}}>
            <span style={{fontSize:24,fontFamily:INTER,fontWeight:300,color:TX}}>de perdre</span>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="e2b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 — "AGIR maintenant" + confident silhouette + green trend + cards ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("e3x",fl*0.01,0)*4,wY=noise2D("e3y",fl*0.008,0.4)*3;
  const wR=noise2D("e3r",fl*0.006,0.5)*0.2,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:30,damping:18,mass:1.5});
  const oS=interpolate(oP,[0,1],[1.08,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[60,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-16,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.4,0,0.2,1)});
  const eOp=interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const IMP=18,skD=Math.max(0,1-(fl-IMP)/10);
  const skX=fl>=IMP?Math.sin(fl*3.3)*6*skD:0;
  const camX=wX+skX,camY=wY+oY,camZ=wZ*oS,camB=Math.max(oB,eP>0.3?eP*6:0);

  const acP=sp(fl,18,fps,{stiffness:130,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.5,0.2,0,0],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const cFlash=interpolate(fl,[18,21],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  const tP=sp(fl,14,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  // IconCheck
  const chkP=sp(fl,8,fps,{stiffness:100,damping:18,mass:1});
  const chkOp=interpolate(chkP,[0,0.2],[0,1],{extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="AGIR" f={fl} s="e3g" fs={300} x={200} y={350} r={-2} c="rgba(0,0,0,0.06)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(0.5px)"}}>
          <ConfidentSilhouette fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.2} sd="e3d"/>
          <GreenTrend fl={fl}/>
          {/* Check icon */}
          <svg width={100} height={100} viewBox="0 0 50 50" style={{position:"absolute",left:800,top:300,opacity:chkOp}}>
            <circle cx={25} cy={25} r={22} fill="none" stroke={GREEN} strokeWidth={2.5}
              style={{filter:`drop-shadow(0 0 6px ${GREEN})`}}/>
            <polyline points="15,25 22,33 35,18" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round"/>
          </svg>
          {/* 3 rule cards */}
          <RuleCard n={1} x={750} y={500} fl={fl} fps={fps} d={12}/>
          <RuleCard n={2} x={750} y={660} fl={fl} fps={fps} d={15}/>
          <RuleCard n={3} x={750} y={820} fl={fl} fps={fps} d={18}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1350,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <SplitReveal text="la clé c'est" delay={14} fontSize={28} fontWeight={300} fontFamily={INTER} color={TX} style={{letterSpacing:"0.1em"}}/>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:160,fontFamily:BEBAS,color:cFlash<1?TX:NEON,
              textShadow:cFlash>=1?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>AGIR</span>
          </div></ChromaticAberration>
          <div style={{position:"absolute",top:1580,left:80,right:80,textAlign:"center"}}>
            <Typewriter text="maintenant" delay={22} speed={2} fontSize={24} fontWeight={300}
              fontFamily={INTER} color={TX} cursorColor={NEON} style={{display:"inline-block",letterSpacing:"0.08em"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="e3b"/></div>
      </div>
      <LightLeak progress={llP} color={GREEN}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

export const ErreursInvestisseurs:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG_BOT}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
