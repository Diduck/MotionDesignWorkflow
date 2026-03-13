/**
 * ModePlanete — Glass-Shatter template (editorial, beige, green)
 * Subject: "La mode détruit la planète — 92M tonnes jetés"
 * Generated from storyboard: mode-planete.json
 * KEY FIX: All scenes fill 3 vertical bands (HAUTE 120-700, MÉDIANE 700-1200, BASSE 1200-1800)
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, TextScramble, Typewriter } from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const BG_C="#eae7e2",BG_E="#b0ada8",PRI="#1a1a1a",ACC="#1B8C4E",HI="#F2A0B7",DANGER="#D43030",TX="#ffffff",SUB="#888888";
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});

const BG=()=><div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at 50% 40%,${BG_C},${BG_E})`}}/>;

/* Recycle icon — 3 arrows in a circle */
const RecycleIcon:React.FC<{fl:number;fps:number;x:number;y:number;sz:number}>=({fl,fps,x,y,sz})=>{
  const p=sp(fl,14,fps,{stiffness:100,damping:16,mass:0.8});
  const drawn=interpolate(p,[0,1],[600,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  const rot=noise2D("rec",fl*0.02,0)*3;
  return(
    <svg width={sz} height={sz} viewBox="0 0 50 50" style={{position:"absolute",left:x,top:y,opacity:op,transform:`rotate(${rot}deg)`}}>
      {/* 3 curved arrows forming recycle symbol */}
      <path d="M25,8 L18,18 L22,18 L22,28 L28,28 L28,18 L32,18Z" fill="none" stroke={ACC} strokeWidth={2}
        strokeDasharray={600} strokeDashoffset={drawn}/>
      <path d="M38,20 L42,30 L38,30 L33,38 L27,34 L32,26 L28,26Z" fill="none" stroke={ACC} strokeWidth={2}
        strokeDasharray={600} strokeDashoffset={drawn} opacity={0.8}/>
      <path d="M12,20 L8,30 L12,30 L17,38 L23,34 L18,26 L22,26Z" fill="none" stroke={ACC} strokeWidth={2}
        strokeDasharray={600} strokeDashoffset={drawn} opacity={0.8} transform="scale(-1,1) translate(-50,0)"/>
    </svg>);
};

/* Price tags — small cards */
const PriceTags:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const tags=[
    {price:"€5",y:750,d:18},{price:"€9.99",y:850,d:21},{price:"€2.50",y:950,d:24},
  ];
  return(<>{tags.map((t,i)=>{
    const p=sp(fl,t.d,fps,{stiffness:120,damping:16,mass:0.8});
    const slideX=interpolate(p,[0,1],[-150,0],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",left:80,top:t.y,width:150,height:60,borderRadius:8,
      backgroundColor:`${PRI}0d`,border:`1px solid ${PRI}20`,
      display:"flex",alignItems:"center",justifyContent:"center",
      transform:`translateX(${slideX}px)`,opacity:op}}>
      <span style={{fontSize:24,fontFamily:INTER,fontWeight:700,color:PRI}}>{t.price}</span>
      {/* Tag hole */}
      <div style={{position:"absolute",top:5,right:10,width:8,height:8,borderRadius:"50%",border:`1px solid ${PRI}40`}}/>
    </div>;
  })}</>);
};

/* Danger bar — red strip */
const DangerBar:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,6,fps,{stiffness:80,damping:20,mass:1});
  const scaleX=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.1],[0,1],{extrapolateRight:"clamp"});
  const counter=Math.min(92,Math.round(interpolate(fl,[10,22],[0,92],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})));
  return(
    <div style={{position:"absolute",left:0,top:1050,width:1080,height:60,backgroundColor:DANGER,
      transform:`scaleX(${scaleX})`,transformOrigin:"left center",opacity:op}}>
      {fl>=10&&<div style={{position:"absolute",top:6,left:80,right:80,display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:40,fontFamily:INTER,fontWeight:900,color:TX}}>{counter}M</span>
        <span style={{fontSize:16,fontFamily:INTER,fontWeight:300,color:TX,opacity:0.8}}>tonnes</span>
      </div>}
    </div>);
};

/* Water drop SVG */
const WaterDrop:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const totalLen=1500;
  const p=sp(fl,2,fps,{stiffness:60,damping:18,mass:1.2});
  const drawn=interpolate(p,[0,1],[totalLen,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  // Water fill rising inside
  const fillH=interpolate(fl,[6,20],[0,400],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const counter=Math.min(10000,Math.round(interpolate(fl,[6,20],[0,10000],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})));
  return(
    <div style={{position:"absolute",left:340,top:200,width:400,height:650,opacity:op}}>
      <svg width={400} height={650} viewBox="0 0 200 325">
        {/* Drop outline */}
        <path d="M100,10 Q140,80 170,160 Q200,240 170,280 Q140,320 100,320 Q60,320 30,280 Q0,240 30,160 Q60,80 100,10Z"
          fill="none" stroke={ACC} strokeWidth={3} strokeDasharray={totalLen} strokeDashoffset={drawn}
          style={{filter:`drop-shadow(0 0 8px ${ACC}50)`}}/>
        {/* Water fill */}
        <clipPath id="drop-clip">
          <path d="M100,10 Q140,80 170,160 Q200,240 170,280 Q140,320 100,320 Q60,320 30,280 Q0,240 30,160 Q60,80 100,10Z"/>
        </clipPath>
        <rect x={0} y={325-fillH/1.6} width={200} height={fillH/1.6} fill={`${ACC}30`} clipPath="url(#drop-clip)"/>
      </svg>
      {/* Counter inside */}
      {fl>=6&&<div style={{position:"absolute",top:200,left:0,width:400,textAlign:"center"}}>
        <span style={{fontSize:64,fontFamily:INTER,fontWeight:900,color:PRI}}>{counter.toLocaleString()}</span>
        <div style={{fontSize:18,fontFamily:INTER,fontWeight:300,color:SUB}}>litres</div>
      </div>}
    </div>);
};

/* T-shirt icon */
const TShirtIcon:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,10,fps,{stiffness:80,damping:18,mass:1});
  const s=interpolate(p,[0,1],[0.5,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  return(
    <svg width={200} height={200} viewBox="0 0 100 100"
      style={{position:"absolute",left:440,top:900,opacity:op,transform:`scale(${s})`}}>
      <path d="M25,15 L10,25 L15,45 L30,40 L30,85 L70,85 L70,40 L85,45 L90,25 L75,15 Q65,5 50,8 Q35,5 25,15Z"
        fill="none" stroke={ACC} strokeWidth={2.5} strokeLinejoin="round"
        style={{filter:`drop-shadow(0 0 6px ${ACC}40)`}}/>
    </svg>);
};

/* Connection dashed line */
const ConnectionLine:React.FC<{fl:number}>=({fl})=>{
  const drawn=interpolate(fl,[14,22],[300,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}>
      <line x1={540} y1={850} x2={540} y2={900} stroke={ACC} strokeWidth={1.5}
        strokeDasharray="5,5" opacity={0.4}
        strokeDashoffset={drawn}/>
    </svg>);
};

/* Small water drops — decorative */
const SmallDrops:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const drops=[{y:400,d:18,sz:60},{y:600,d:21,sz:50},{y:800,d:24,sz:40}];
  return(<>{drops.map((dr,i)=>{
    const p=sp(fl,dr.d,fps,{stiffness:100,damping:14,mass:0.7});
    const s=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
    const pulse=0.5+Math.sin(fl*0.1+i*2)*0.4;
    return(
      <svg key={i} width={dr.sz} height={dr.sz*1.3} viewBox="0 0 30 39"
        style={{position:"absolute",left:750,top:dr.y,transform:`scale(${s})`,opacity:pulse}}>
        <path d="M15,2 Q22,14 26,22 Q30,30 22,36 Q15,39 8,36 Q0,30 4,22 Q8,14 15,2Z"
          fill={`${ACC}25`} stroke={ACC} strokeWidth={1.5}/>
      </svg>);
  })}</>);
};

/* Planet Earth — CSS + SVG */
const PlanetEarth:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:30,damping:16,mass:1.4});
  const s=interpolate(p,[0,1],[0.5,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const rot=fl*0.5;
  return(
    <div style={{position:"absolute",left:290,top:250,width:500,height:500,borderRadius:"50%",opacity:op,
      transform:`scale(${s})`,
      background:`radial-gradient(circle at 38% 35%,#4CAF50,#1B8C4E 40%,#0D4A26 80%)`,
      boxShadow:`0 0 40px ${ACC}30, 0 0 80px ${ACC}15`}}>
      <svg width={500} height={500} style={{position:"absolute",inset:0}}>
        {/* Continent-like blobs */}
        <ellipse cx={200} cy={180} rx={80} ry={60} fill="rgba(139,195,74,0.3)" transform={`rotate(${rot*0.3} 200 180)`}/>
        <ellipse cx={320} cy={280} rx={60} ry={90} fill="rgba(139,195,74,0.25)" transform={`rotate(${-rot*0.2} 320 280)`}/>
        <ellipse cx={150} cy={340} rx={50} ry={40} fill="rgba(139,195,74,0.2)"/>
      </svg>
    </div>);
};

/* Leaf icons — radial around planet. COVERS HAUTE+MÉDIANE bands */
const LeafIcons:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const leaves=[
    {angle:0,dist:300,y:150,x:520,sz:70,d:4},
    {angle:1,dist:300,y:350,x:830,sz:60,d:6},
    {angle:2,dist:300,y:600,x:800,sz:80,d:8},
    {angle:3,dist:300,y:850,x:700,sz:65,d:10},
    {angle:4,dist:300,y:750,x:100,sz:55,d:12},
    {angle:5,dist:300,y:450,x:80,sz:70,d:14},
  ];
  return(<>{leaves.map((l,i)=>{
    const p=sp(fl,l.d,fps,{stiffness:120,damping:14,mass:0.7});
    const s=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
    const floatY=Math.sin(fl*0.06+i*1.2)*5;
    return(
      <svg key={i} width={l.sz} height={l.sz} viewBox="0 0 40 40"
        style={{position:"absolute",left:l.x,top:l.y+floatY,transform:`scale(${s}) rotate(${i*30}deg)`,opacity:0.7}}>
        <path d="M20,5 Q35,15 30,30 Q20,38 10,30 Q5,15 20,5Z" fill={`${ACC}30`} stroke={ACC} strokeWidth={1.5}/>
        <line x1={20} y1={8} x2={20} y2={32} stroke={ACC} strokeWidth={0.8} opacity={0.5}/>
      </svg>);
  })}</>);
};

/* Heart outline */
const HeartIcon:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,10,fps,{stiffness:100,damping:16,mass:0.8});
  const drawn=interpolate(p,[0,1],[500,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  return(
    <svg width={150} height={150} viewBox="0 0 75 75" style={{position:"absolute",left:700,top:700,opacity:op}}>
      <path d="M37,65 C10,45 0,25 15,12 Q27,2 37,15 Q47,2 60,12 C75,25 65,45 37,65Z"
        fill="none" stroke={ACC} strokeWidth={2.5}
        strokeDasharray={500} strokeDashoffset={drawn}
        style={{filter:`drop-shadow(0 0 6px ${ACC}40)`}}/>
    </svg>);
};

/* Camera wrapper — shared across scenes */
const CamWrap:React.FC<{fl:number;fps:number;children:React.ReactNode;
  seed:string;enter:{sx:number;sy:number;sScale:number;sBlur:number;stiff:number;damp:number;mass:number};
  exitDir:"left"|"right-up"|"down-left"|"up-right"|"fade";exitFrames:number;sceneEnd:number;
  impactFrame?:number;shakeI?:number;shakeD?:number}>=
  ({fl,fps,children,seed,enter,exitDir,exitFrames,sceneEnd,impactFrame=16,shakeI=7,shakeD=8})=>{
  const wX=noise2D(`${seed}x`,fl*0.012,0)*6,wY=noise2D(`${seed}y`,fl*0.01,0.5)*4;
  const wR=noise2D(`${seed}r`,fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:enter.stiff,damping:enter.damp,mass:enter.mass});
  const oS=interpolate(oP,[0,1],[enter.sScale,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[enter.sx,0],{extrapolateRight:"clamp",easing:eOut});
  const oY=interpolate(oP,[0,1],[enter.sy,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[enter.sBlur,2,0],{extrapolateRight:"clamp"});
  const localEnd=sceneEnd;
  const eP=interpolate(fl,[localEnd-exitFrames,localEnd],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=exitDir==="left"?eP*-350:exitDir==="right-up"?eP*300:exitDir==="up-right"?eP*300:0;
  const eY=exitDir==="left"?0:exitDir==="right-up"?eP*-200:exitDir==="down-left"?eP*200:0;
  const eB=exitDir==="fade"?0:eP*18;
  const eOp=exitDir==="fade"?interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}):1;
  const skD=Math.max(0,1-(fl-impactFrame)/shakeD);
  const skX=fl>=impactFrame?Math.sin(fl*3.5)*shakeI*skD:0;
  const skY=fl>=impactFrame?Math.cos(fl*4.5)*shakeI*0.6*skD:0;
  const camX=wX+oX+eX+skX,camY=wY+oY+eY+skY,camZ=wZ*oS*(1+eP*0.06);
  const camB=Math.max(oB,eB);
  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}>
      <BG/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,
        filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        {children}
      </div>
    </AbsoluteFill>);
};

/* ═══ SCENE 1 — "92M tonnes JETÉS" + image + danger bar + price tags ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const acP=sp(fl,26,fps,{stiffness:180,damping:13,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <CamWrap fl={fl} fps={fps} seed="m1" enter={{sx:50,sy:0,sScale:1.12,sBlur:12,stiff:40,damp:18,mass:1.3}}
      exitDir="left" exitFrames={8} sceneEnd={END} impactFrame={26} shakeI={8} shakeD={8}>
      {/* Z0 Ghost */}
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m1x",fl*0.012,0)*6*0.15}px,0)`,filter:"blur(4px)"}}>
        <Ghost t="92M" f={fl} s="m1g" fs={300} x={200} y={400} r={-3} c={`${DANGER}08`} fontFamily={INTER}/>
      </div>
      {/* Z1 grid */}
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m1x",fl*0.012,0)*6*0.3}px,0)`}}>
        <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}>
          {Array.from({length:13},(_,i)=><line key={i} x1={i*89} y1={0} x2={i*89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.03}/>)}
        </svg>
      </div>
      {/* Z2 main visuals — HERO IMAGE spans HAUTE+MÉDIANE */}
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m1x",fl*0.012,0)*6*0.55}px,0)`}}>
        <Dots f={fl} n={8} c={ACC} sp={0.3} sd="m1d"/>
        {/* Hero image — 700×900 at y=150 to y=1050. Covers HAUTE+MÉDIANE ✅ */}
        <div style={{position:"absolute",left:190,top:150,width:700,height:900,filter:"grayscale(100%) contrast(1.1)",overflow:"hidden",borderRadius:4}}>
          <AnimatedImage src="generated/telescope-3d.png" entrance="parallax-rise" width={700} height={900}
            delay={3} exitFrame={END-10} exitDuration={8} objectFit="cover"/>
        </div>
        {/* Red danger bar at y=1050 — boundary MÉDIANE/BASSE */}
        <DangerBar fl={fl} fps={fps}/>
        {/* Recycle icon at y=700 — MÉDIANE ✅ */}
        <RecycleIcon fl={fl} fps={fps} x={800} y={700} sz={100}/>
        {/* Price tags at y=750-950 — MÉDIANE ✅ */}
        <PriceTags fl={fl} fps={fps}/>
      </div>
      {/* Z3 text — BASSE band */}
      <div style={{position:"absolute",inset:0}}>
        <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
          <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:SUB,letterSpacing:"0.1em"}}>de tonnes de vêtements</span>
        </div>
        <ChromaticAberration intensity={acChroma}><div style={{
          position:"absolute",top:1420,left:80,right:80,textAlign:"center",
          transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
          transformOrigin:"center center",
        }}>
          <span style={{fontSize:140,fontFamily:INTER,fontWeight:900,color:fl>=26?HI:PRI,
            textShadow:fl>=26?`0 0 40px ${HI}50`:"none"}}>JETÉS</span>
        </div></ChromaticAberration>
      </div>
      {/* Z4 Bokeh */}
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m1x",fl*0.012,0)*6*-0.3}px,0)`,filter:"blur(3px)"}}>
        <Bokeh f={fl} n={4} c={ACC} sd="m1b"/>
      </div>
      <LightLeak progress={llP} color={DANGER}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)"/><Grain opacity={0.035}/><Vignette i={0.5}/>
    </CamWrap>);
};

/* ═══ SCENE 2 — "10000 litres pour UN T-SHIRT" + water drop + t-shirt icon ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const acP=sp(fl,26,fps,{stiffness:160,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.6,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <CamWrap fl={fl} fps={fps} seed="m2" enter={{sx:-60,sy:0,sScale:1.1,sBlur:10,stiff:45,damp:20,mass:1.2}}
      exitDir="right-up" exitFrames={8} sceneEnd={END-START} impactFrame={26} shakeI={7} shakeD={10}>
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m2x",fl*0.01,0)*5*0.15}px,0)`,filter:"blur(4px)"}}>
        <Ghost t="EAU" f={fl} s="m2g" fs={280} x={-20} y={300} r={3} c={`${ACC}08`} fontFamily={INTER}/>
      </div>
      <div style={{position:"absolute",inset:0,transform:`translate(${noise2D("m2x",fl*0.01,0)*5*0.55}px,0)`}}>
        <Dots f={fl} n={6} c={ACC} sp={0.25} sd="m2d"/>
        {/* Water drop 400×650 at y=200 — spans HAUTE ✅ */}
        <WaterDrop fl={fl} fps={fps}/>
        {/* T-shirt at y=900 — MÉDIANE ✅ */}
        <TShirtIcon fl={fl} fps={fps}/>
        {/* Connection line drop→shirt */}
        <ConnectionLine fl={fl}/>
        {/* Small drops at right y=400-800 — HAUTE+MÉDIANE ✅ */}
        <SmallDrops fl={fl} fps={fps}/>
      </div>
      <div style={{position:"absolute",inset:0}}>
        <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
          <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:SUB,letterSpacing:"0.1em"}}>litres d&apos;eau pour</span>
        </div>
        <div style={{position:"absolute",top:1420,left:80,right:80,textAlign:"center",opacity:acOp,
          transform:`scale(${acScale})`,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
          transformOrigin:"center center"}}>
          <SplitReveal text="UN T-SHIRT" delay={26} fontSize={100} fontWeight={900} fontFamily={INTER}
            color={fl>=26?ACC:PRI} style={{textShadow:fl>=26?`0 0 30px ${ACC}40`:"none"}}/>
        </div>
      </div>
      <div style={{position:"absolute",inset:0,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={ACC} sd="m2b"/></div>
      <LightLeak progress={llP} color={ACC}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)"/><Grain opacity={0.035}/><Vignette i={0.5}/>
    </CamWrap>);
};

/* ═══ SCENE 3 — "AGIR pour la planète" + earth + leaves + heart ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const acP=sp(fl,24,fps,{stiffness:140,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,20,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <CamWrap fl={fl} fps={fps} seed="m3" enter={{sx:0,sy:50,sScale:1.08,sBlur:10,stiff:30,damp:18,mass:1.5}}
      exitDir="fade" exitFrames={16} sceneEnd={END-START} impactFrame={24} shakeI={6} shakeD={10}>
      <div style={{position:"absolute",inset:0,transform:`translate(0,${noise2D("m3y",fl*0.008,0.4)*3*0.15}px)`,filter:"blur(4px)"}}>
        <Ghost t="AGIR" f={fl} s="m3g" fs={260} x={100} y={300} r={-2} c={`${ACC}06`} fontFamily={INTER}/>
      </div>
      <div style={{position:"absolute",inset:0,transform:`translate(0,${noise2D("m3y",fl*0.008,0.4)*3*0.3}px)`,filter:"blur(0.5px)"}}>
        {/* Planet 500×500 at y=250 — HAUTE ✅ */}
        <PlanetEarth fl={fl} fps={fps}/>
      </div>
      <div style={{position:"absolute",inset:0,transform:`translate(0,${noise2D("m3y",fl*0.008,0.4)*3*0.55}px)`}}>
        <Dots f={fl} n={6} c={ACC} sp={0.2} sd="m3d"/>
        {/* 6 leaf icons at y=150-850 — HAUTE+MÉDIANE ✅ */}
        <LeafIcons fl={fl} fps={fps}/>
        {/* Heart at y=700 — MÉDIANE ✅ */}
        <HeartIcon fl={fl} fps={fps}/>
        {/* Second image at y=850 — MÉDIANE ✅ */}
        <div style={{position:"absolute",left:600,top:850,width:350,height:400,filter:"grayscale(100%) contrast(1.05)",overflow:"hidden",borderRadius:4}}>
          <AnimatedImage src="generated/nebula-orb.png" entrance="mask-diamond" width={350} height={400}
            delay={START+14} exitFrame={END-10} exitDuration={8}/>
        </div>
      </div>
      <div style={{position:"absolute",inset:0}}>
        <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
          <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:SUB,letterSpacing:"0.1em"}}>il est temps d&apos;</span>
        </div>
        <div style={{position:"absolute",top:1420,left:80,right:80,textAlign:"center",opacity:acOp,
          transform:`scale(${acScale})`,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
          transformOrigin:"center center"}}>
          <TextScramble text="AGIR" delay={24} fontSize={120} fontWeight={900} fontFamily={INTER}
            color={fl>=24?ACC:PRI} style={{textShadow:fl>=24?`0 0 30px ${ACC}40`:"none"}}/>
        </div>
        <div style={{position:"absolute",top:1560,left:80,right:80,textAlign:"center"}}>
          <Typewriter text="pour la planète" delay={28} speed={2} fontSize={24} fontWeight={300}
            fontFamily={INTER} color={SUB} cursorColor={ACC} style={{display:"inline-block",letterSpacing:"0.08em"}}/>
        </div>
      </div>
      <div style={{position:"absolute",inset:0,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={ACC} sd="m3b"/></div>
      <LightLeak progress={llP} color={ACC}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={18} color="rgba(176,173,168,0.4)"/><Grain opacity={0.035}/><Vignette i={0.5}/>
    </CamWrap>);
};

export const ModePlanete:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG_E}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
