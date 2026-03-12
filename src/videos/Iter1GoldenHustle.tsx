import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, Typewriter } from "../lib/toolkit";

const BG_TOP="#E8C832",BG_BOT="#1A1500",NEON="#FFE44D",TX="#FFFFFF",TX_ALT="#F5D442",BLOB="#4A3D10",BLOB_E="#6B5A1A";
const {fontFamily:BEBAS}=loadBebas("normal",{weights:["400"],subsets:["latin"]});
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","800"],subsets:["latin"]});
const nF="drop-shadow(0 0 12px #FFE44D) drop-shadow(0 0 24px rgba(255,228,77,0.3))";

const GoldBg=()=>(<div style={{position:"absolute",inset:0,background:`linear-gradient(180deg,${BG_TOP} 0%,${BG_BOT} 100%)`}}/>);

/* Camera helper — every scene uses this pattern */
const useCam=(fl:number,fps:number,cfg:{sx:number;sy:number;ss:number;spr:{stiffness:number;damping:number;mass:number};wI:number;wS:number;exDir:[number,number];exF:number;imp:number;impI:number;impD:number;seed:string})=>{
  const wX=noise2D(cfg.seed+"x",fl*cfg.wS,0)*cfg.wI;
  const wY=noise2D(cfg.seed+"y",fl*cfg.wS,0.5)*cfg.wI;
  const wR=noise2D(cfg.seed+"r",fl*0.008,0.2)*0.2;
  const wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,cfg.spr);
  const oScale=interpolate(oP,[0,1],[cfg.ss,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[cfg.sx,0],{extrapolateRight:"clamp",easing:eOut});
  const oY=interpolate(oP,[0,1],[cfg.sy,0],{extrapolateRight:"clamp",easing:eOut});
  const oBlur=interpolate(oP,[0,0.15,1],[10,2,0],{extrapolateRight:"clamp"});
  const skD=Math.max(0,1-(fl-cfg.imp)/cfg.impD);
  const skX=fl>=cfg.imp?Math.sin(fl*3.5)*cfg.impI*skD:0;
  const skY=fl>=cfg.imp?Math.cos(fl*4.8)*cfg.impI*0.7*skD:0;
  return {wX,wY,wR,wZ,oScale,oX,oY,oBlur,skX,skY};
};

const useExit=(frame:number,END:number,frames:number,dir:[number,number])=>{
  const eP=interpolate(frame,[END-frames,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  return {eP,eX:eP*dir[0],eY:eP*dir[1],eB:eP*20};
};

const useAccent=(fl:number,fps:number,d:number,scale:number,spr:{stiffness:number;damping:number;mass:number})=>{
  const p=sp(fl,d,fps,spr);
  return {
    acScale:interpolate(p,[0,1],[scale,1]),
    acOp:interpolate(p,[0,0.06],[0,1],{extrapolateRight:"clamp"}),
    acBlur:interpolate(p,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"}),
    acChroma:interpolate(p,[0,0.12,0.4,1],[0.6,0.2,0,0],{extrapolateRight:"clamp"}),
    cFlash:interpolate(fl,[d,d+3],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}),
  };
};

/* Silhouette 1200px */
const Silhouette:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:40,damping:18,mass:1.3});
  const slideY=interpolate(p,[0,1],[1800,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const sway=noise2D("sil",fl*0.008,0)*3;
  return(
    <div style={{position:"absolute",left:330,top:120,transform:`translateY(${slideY}px) translateX(${sway}px)`,opacity:op}}>
      <svg width={420} height={1200} viewBox="0 0 210 840">
        <ellipse cx={105} cy={50} rx={32} ry={40} fill="#0a0800"/>
        <path d="M60 90L50 300Q48 400 55 500L70 840H140L155 500Q162 400 160 300L150 90Z" fill="#0a0800"/>
        <path d="M60 90Q75 60 105 10Q135 60 150 90" fill="none" stroke={NEON} strokeWidth={4} style={{filter:nF}}/>
        <path d="M78 110L105 220L132 110" fill="none" stroke={NEON} strokeWidth={3} style={{filter:"drop-shadow(0 0 8px #FFE44D)"}}/>
        <rect x={95} y={92} width={20} height={45} fill="rgba(255,255,255,0.06)" rx={2}/>
        <line x1={40} y1={120} x2={60} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5}/>
        <line x1={170} y1={120} x2={150} y2={90} stroke={NEON} strokeWidth={2} opacity={0.5}/>
        <line x1={85} y1={400} x2={75} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35}/>
        <line x1={125} y1={400} x2={135} y2={830} stroke={NEON} strokeWidth={1.5} opacity={0.35}/>
        <line x1={70} y1={835} x2={50} y2={840} stroke={NEON} strokeWidth={2.5}/>
        <line x1={140} y1={835} x2={160} y2={840} stroke={NEON} strokeWidth={2.5}/>
      </svg>
    </div>
  );
};

const SmokeWisps:React.FC<{fl:number}>=({fl})=>(<>{[0,1,2].map(i=>{
  const xO=Math.sin(fl*0.05+i*1.5)*15;const yO=-(fl*1.2+i*20)%200;
  const op=Math.max(0,0.35-Math.abs(yO)/200*0.35);
  return <div key={i} style={{position:"absolute",left:580+xO+i*8,top:200+yO,width:2,height:40+i*10,borderRadius:1,opacity:op,background:"linear-gradient(to top,rgba(255,255,255,0.3),transparent)"}}/>;
})}</>);

const NeonSpiral:React.FC<{fl:number}>=({fl})=>{
  const op=interpolate(fl,[5,9],[0,0.5],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const a=fl*0.15;
  const pts=Array.from({length:50},(_,i)=>{const an=a+(i/50)*Math.PI*5;const r=(i/50)*90;return`${700+Math.cos(an)*r},${350+Math.sin(an)*r}`;}).join(" ");
  return <polyline points={pts} fill="none" stroke={NEON} strokeWidth={2.5} opacity={op} style={{filter:"drop-shadow(0 0 6px #FFE44D) drop-shadow(0 0 12px rgba(255,228,77,0.3))"}}/>;
};

const NumberCard:React.FC<{n:number;x:number;y:number;fl:number;fps:number;d:number}>=({n,x,y,fl,fps,d})=>{
  const p=sp(fl,d,fps,{stiffness:150,damping:18,mass:0.8});
  const s=interpolate(p,[0,1],[0.5,1],{easing:eOutBack});
  const fromX=n%2===1?-160:160;
  const tx=interpolate(p,[0,1],[fromX,0],{extrapolateRight:"clamp",easing:eOut});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const glow=0.3+Math.sin(fl*0.13)*0.12;
  return(<div style={{position:"absolute",left:x,top:y,width:225,height:225,borderRadius:16,border:`5px solid ${NEON}`,transform:`scale(${s}) translateX(${tx}px)`,opacity:op,boxShadow:`0 0 22px 8px rgba(255,228,77,${glow})`,display:"flex",alignItems:"center",justifyContent:"center",backgroundColor:"rgba(10,8,0,0.25)"}}>
    <span style={{fontSize:100,fontFamily:INTER,fontWeight:800,color:TX}}>{n}</span>
  </div>);
};

const LightStreaks:React.FC<{fl:number}>=({fl})=>{
  const bOp=interpolate(fl,[22,26],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(<>{[{x:380,sp:1,h:80,op:.08},{x:520,sp:1.5,h:100,op:.1},{x:660,sp:2,h:120,op:.12}].map((s,i)=>{
    const yP=(fl*s.sp*3+i*150)%800+300;
    return <div key={i} style={{position:"absolute",left:s.x,top:yP,width:1.5,height:s.h,opacity:s.op*bOp,background:"linear-gradient(to bottom,transparent,rgba(255,255,255,0.5),transparent)"}}/>;
  })}</>);
};

/* ═══ SCENE 1 ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const c=useCam(fl,fps,{sx:-50,sy:20,ss:1.12,spr:{stiffness:35,damping:18,mass:1.4},wI:5,wS:0.012,exDir:[350,-200],exF:8,imp:12,impI:7,impD:8,seed:"g1"});
  const ex=useExit(frame,END,8,[350,-200]);
  const ac=useAccent(fl,fps,12,2.2,{stiffness:200,damping:14,mass:1.1});
  const tP=sp(fl,8,fps,{stiffness:100,damping:22,mass:0.9});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const tY=interpolate(tP,[0,1],[20,0],{extrapolateRight:"clamp",easing:eOut});
  const zoomCreep=interpolate(fl,[0,END],[1,1.12],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const camX=c.wX+c.oX+ex.eX+c.skX,camY=c.wY+c.oY+ex.eY+c.skY;
  const camZ=c.wZ*c.oScale*zoomCreep*(1+ex.eP*0.08),camB=Math.max(c.oBlur,ex.eB);
  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="ESPACE" f={fl} s="g1g" fs={130} x={-60} y={300} r={5} c="rgba(0,0,0,0.07)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(0.5px)"}}>
          <Silhouette fl={fl} fps={fps}/><SmokeWisps fl={fl}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={NEON} sp={0.3} sd="g1d"/>
          <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}><NeonSpiral fl={fl}/></svg>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1380,left:80,right:80,textAlign:"center",opacity:tOp,transform:`translateY(${tY}px)`}}>
            <span style={{fontSize:32,fontFamily:INTER,fontWeight:300,color:TX,letterSpacing:"0.08em"}}>L&apos;ESPACE</span>
          </div>
          <ChromaticAberration intensity={ac.acChroma}><div style={{position:"absolute",top:1440,left:80,right:80,textAlign:"center",transform:`scale(${ac.acScale})`,opacity:ac.acOp,filter:ac.acBlur>0.1?`blur(${ac.acBlur}px)`:undefined,transformOrigin:"center center"}}>
            <span style={{fontSize:130,fontFamily:BEBAS,color:ac.cFlash<1?TX:TX_ALT,textShadow:ac.cFlash>=1?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>INFINI</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={3} c={NEON} sd="g1b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/><EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const c=useCam(fl,fps,{sx:60,sy:0,ss:1.08,spr:{stiffness:45,damping:20,mass:1.3},wI:5,wS:0.012,exDir:[-300,250],exF:8,imp:16,impI:8,impD:10,seed:"g2"});
  const ex=useExit(frame,END,8,[-300,250]);
  const ac=useAccent(fl,fps,16,2,{stiffness:180,damping:13,mass:1.1});
  const tP=sp(fl,10,fps,{stiffness:100,damping:22,mass:0.9});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const camX=c.wX+c.oX+ex.eX+c.skX,camY=c.wY+ex.eY+c.skY;
  const camZ=c.wZ*c.oScale*(1+ex.eP*0.08),camB=Math.max(c.oBlur,ex.eB);
  return(
    <AbsoluteFill style={{overflow:"hidden"}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="étoiles" f={fl} s="g2g" fs={100} x={250} y={180} r={4} c="rgba(0,0,0,0.06)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}>
            {Array.from({length:13},(_,i)=><line key={i} x1={i*89} y1={0} x2={i*89} y2={1920} stroke={TX} strokeWidth={0.5} opacity={0.03}/>)}
          </svg>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={NEON} sp={0.25} sd="g2d"/>
          <NumberCard n={1} x={162} y={120} fl={fl} fps={fps} d={3}/>
          <NumberCard n={2} x={648} y={380} fl={fl} fps={fps} d={6}/>
          <NumberCard n={3} x={162} y={640} fl={fl} fps={fps} d={9}/>
          <NumberCard n={4} x={648} y={900} fl={fl} fps={fps} d={12}/>
          <NumberCard n={5} x={162} y={1100} fl={fl} fps={fps} d={15}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1420,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <SplitReveal text="AU-DELÀ DES" delay={10} fontSize={32} fontWeight={300} fontFamily={INTER} color={TX} style={{letterSpacing:"0.08em"}}/>
          </div>
          <ChromaticAberration intensity={ac.acChroma}><div style={{position:"absolute",top:1470,left:80,right:80,textAlign:"center",transform:`scale(${ac.acScale})`,opacity:ac.acOp,filter:ac.acBlur>0.1?`blur(${ac.acBlur}px)`:undefined,transformOrigin:"center center"}}>
            <span style={{fontSize:130,fontFamily:BEBAS,color:TX_ALT,textShadow:`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`}}>ÉTOILES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="g2b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/><EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const c=useCam(fl,fps,{sx:0,sy:80,ss:1.08,spr:{stiffness:30,damping:18,mass:1.5},wI:4,wS:0.01,exDir:[0,0],exF:16,imp:18,impI:6,impD:10,seed:"g3"});
  const eP=interpolate(frame,[END-16,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.4,0,0.2,1)});
  const eOp=interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const ac=useAccent(fl,fps,18,1.8,{stiffness:130,damping:14,mass:1.2});
  const tP=sp(fl,10,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const blobP=sp(fl,2,fps,{stiffness:18,damping:14,mass:1.5});
  const bG=interpolate(blobP,[0,1],[0,1],{extrapolateRight:"clamp"});
  const bOp=interpolate(blobP,[0,0.3],[0,0.9],{extrapolateRight:"clamp"});
  const bT=fl*0.04;
  const bRx=50+bG*300+Math.sin(bT)*50,bRy=60+bG*360+Math.cos(bT*0.7)*60,bRot=Math.sin(bT*0.3)*6;
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const camX=c.wX+c.skX,camY=c.wY+c.oY,camZ=c.wZ*c.oScale,camB=Math.max(c.oBlur,eP>0.3?eP*6:0);
  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><GoldBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="mondes" f={fl} s="g3g" fs={120} x={-40} y={320} r={3} c="rgba(0,0,0,0.06)" fontFamily={BEBAS}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}/>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={NEON} sp={0.2} sd="g3d"/>
          <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none"}}>
            <ellipse cx={540} cy={700} rx={bRx+20} ry={bRy+25} fill={BLOB_E} opacity={0.3*(bOp/0.9)} filter="url(#bb)" transform={`rotate(${bRot},540,700)`}/>
            <ellipse cx={540} cy={700} rx={bRx} ry={bRy} fill={BLOB} opacity={bOp} transform={`rotate(${bRot},540,700)`}/>
            <defs><filter id="bb"><feGaussianBlur stdDeviation="12"/></filter></defs>
          </svg>
          <LightStreaks fl={fl}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:620,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <Typewriter text="SE CACHENT DES" delay={10} speed={2} fontSize={32} fontWeight={300} fontFamily={INTER} color={TX} cursorColor={NEON} style={{display:"inline-block",letterSpacing:"0.08em"}}/>
          </div>
          <ChromaticAberration intensity={ac.acChroma}><div style={{position:"absolute",top:680,left:80,right:80,textAlign:"center",transform:`scale(${ac.acScale})`,opacity:ac.acOp,filter:ac.acBlur>0.1?`blur(${ac.acBlur}px)`:undefined,transformOrigin:"center center"}}>
            <span style={{fontSize:140,fontFamily:BEBAS,color:ac.cFlash<1?TX:TX_ALT,textShadow:ac.cFlash>=1?`0 0 50px ${NEON}50, 0 0 100px ${NEON}25`:"none"}}>MONDES</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={NEON} sd="g3b"/></div>
      </div>
      <LightLeak progress={llP} color={NEON}/><ScanLineFlash progress={llP}/><EdgeBlur intensity={20} color="rgba(26,21,0,0.5)"/><Grain opacity={0.04}/><Vignette i={0.55}/>
    </AbsoluteFill>);
};

export const Iter1GoldenHustle:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG_BOT}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
