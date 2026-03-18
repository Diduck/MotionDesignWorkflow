/**
 * GlassShatterIter5 — "Chantier Permanent" (glass-shatter template) — FINAL
 * Transcription: Ton foie se regenere en 300 jours. Ton squelette en 10 ans.
 * Ton corps est un chantier permanent qui ne s'arrete jamais.
 *
 * ALL ITER1-4 FIXES APPLIED. Maximum quality push.
 * LAYOUTS: S1=hero-center-dominant (50%+), S2=split-screen L/R,
 *          S3=fullbleed-bg+overlay, S4=circle+shatter, S5=clean
 */
import React from "react";
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, Easing, random,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh,
  LightLeak, ChromaticAberration, ScanLineFlash,
} from "../lib/effects";
import {
  CharStagger, SplitReveal, CounterRoll, TextScramble,
  Typewriter, KineticLine, sp, SPRINGS,
} from "../lib/toolkit";
import { AnimatedImage } from "../lib/visuals";

const { fontFamily: inter } = loadInter("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["400"], subsets: ["latin"] });

const BG = "#eae7e2"; const BG_E = "#b0ada8";
const PRI = "#1a1a1a"; const ACC = "#1B8C4E"; const PINK = "#F2A0B7";
const WHITE = "#ffffff"; const SUB = "#555555";
const FPS = 24;
const eAcc = Easing.bezier(0.4, 0, 1, 1);
const MASK = "radial-gradient(ellipse at center, black 55%, transparent 100%)";

const S1S = 0, S1E = 36, S2S = 32, S2E = 60, S3S = 56, S3E = 80;
const S4S = 76, S4E = 124, S5S = 116, S5E = 144;

const cm = (fl: number, s: string) => ({
  wX: noise2D(`c${s}x`, fl * 0.012, 0) * 10, wY: noise2D(`c${s}y`, fl * 0.01, 0.5) * 7,
  wR: noise2D(`c${s}r`, fl * 0.008, 0.2) * 0.35, wZ: 1 + Math.sin(fl * 0.05) * 0.003,
});

const Grid: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 89} y1={0} x2={i * 89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.04} />)}
    {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 89} x2={1080} y2={i * 89} stroke={PRI} strokeWidth={0.5} opacity={0.04} />)}
  </svg>
);
const Reg: React.FC = () => (<>{[[40,40],[1030,40],[40,1870]].map(([x,y],i) => (
  <div key={i} style={{ position: "absolute", left: x, top: y }}><div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: PRI, opacity: 0.3 }} /><div style={{ width: 1, height: 30, backgroundColor: PRI, opacity: 0.2, marginLeft: 4.5, marginTop: 4 }} /></div>
))}</>);

const Pend: React.FC<{ fl: number; d: number }> = ({ fl, d }) => {
  const p = sp(fl, d, FPS, { stiffness: 80, damping: 12, mass: 1 }); const h = interpolate(p, [0,1], [-100,0]); const sw = Math.sin(fl*0.04)*3;
  return (<><div style={{ position:"absolute",left:"15%",top:0,width:1,height:180+h,backgroundColor:PRI,opacity:0.15,transform:`rotate(${sw}deg)`,transformOrigin:"top center" }}><div style={{ position:"absolute",bottom:-5,left:-4,width:9,height:9,borderRadius:"50%",backgroundColor:PRI,opacity:0.4 }} /></div>
  <div style={{ position:"absolute",right:"15%",top:0,width:1,height:150+h,backgroundColor:PRI,opacity:0.12,transform:`rotate(${-sw*0.7}deg)`,transformOrigin:"top center" }}><div style={{ position:"absolute",bottom:-5,left:-4,width:9,height:9,borderRadius:"50%",backgroundColor:PRI,opacity:0.35 }} /></div></>);
};

const Mag: React.FC<{ x:number; y:number; sz:number; frame:number; d:number }> = ({ x,y,sz,frame,d }) => {
  if (frame >= S5S) return null;
  const p = sp(frame, d, FPS, SPRINGS.gentle);
  return (<div style={{ position:"absolute",left:x+Math.cos(frame*0.5*Math.PI/180)*10,top:y+Math.sin(frame*0.5*Math.PI/180)*10,transform:`scale(${interpolate(p,[0,1],[0.6,1])})`,opacity:interpolate(p,[0,0.3],[0,1],{extrapolateRight:"clamp"}) }}>
    <svg width={sz} height={sz} viewBox="0 0 100 100"><circle cx="40" cy="40" r="30" fill="none" stroke="#555" strokeWidth="4" /><circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.1)" /><line x1="62" y1="62" x2="90" y2="90" stroke="#666" strokeWidth="6" strokeLinecap="round" /></svg>
  </div>);
};

const Shatter: React.FC<{ frame:number; trig:number; cx:number; cy:number; r:number }> = ({ frame,trig,cx,cy,r }) => {
  if (frame >= S5S) return null; const el = frame - trig; if (el < 0) return null;
  if (el < 3) { const cp = el/3; return (<svg style={{position:"absolute",left:cx-r,top:cy-r}} width={r*2} height={r*2} viewBox={`0 0 ${r*2} ${r*2}`}>{Array.from({length:10},(_,i)=>{const a=(i/10)*Math.PI*2;return <line key={i} x1={r} y1={r} x2={r+Math.cos(a)*r*cp} y2={r+Math.sin(a)*r*cp} stroke={WHITE} strokeWidth={1.5} opacity={0.9} />;})}</svg>); }
  if (el < 35) { const t=(el-3)/32; const CL=S5S-6; return (<>{Array.from({length:55},(_,i)=>{const a=random(`s5a${i}`)*Math.PI*2;const sp2=400+random(`s5sp${i}`)*800;const x=cx+Math.cos(a)*sp2*t;const y=cy+Math.sin(a)*sp2*t+400*t*t;const bO=interpolate(t,[0,0.7,1],[1,0.8,0],{extrapolateRight:"clamp"});const fO=frame>=CL?Math.max(0,bO*(1-(frame-CL)/6)):bO;const w=15+random(`s5w${i}`)*35,h2=12+random(`s5h${i}`)*25;return <div key={i} style={{position:"absolute",left:x-w/2,top:y-h2/2,width:w,height:h2,backgroundColor:random(`s5c${i}`)>0.35?ACC:(random(`s5c2${i}`)>0.5?PRI:PINK),transform:`rotate(${(random(`s5r${i}`)-0.5)*720*t}deg)`,opacity:fO,clipPath:`polygon(${random(`p1${i}`)*30}% 0%, 100% ${random(`p2${i}`)*40}%, ${60+random(`p3${i}`)*40}% 100%, 0% ${60+random(`p4${i}`)*40}%)`}} />;})}</>); }
  return null;
};

const Swoosh: React.FC<{ x:number; y:number; w:number; fl:number; d:number }> = ({ x,y,w,fl,d }) => {
  const p = interpolate(fl,[d,d+10],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.16,1,0.3,1)});
  return (<svg style={{position:"absolute",left:x,top:y,overflow:"visible"}} width={w} height={20} viewBox={`0 0 ${w} 20`}><path d={`M0 10 C${w*0.2} 2, ${w*0.5} 18, ${w} 8`} fill="none" stroke={PRI} strokeWidth={2.5} strokeDasharray={w*1.5} strokeDashoffset={w*1.5*(1-p)} opacity={0.8} /></svg>);
};

// ═══ S1 — "300 JOURS" (hero-center-dominant — liver fills 50%+ of frame) ═══
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S1S; if (fl < 0 || frame > S1E + 2) return null;
  const c = cm(fl, "1a5"); const op = sp(fl, 0, FPS, { stiffness: 120, damping: 18, mass: 0.8 });
  const oB = interpolate(op,[0,1],[4,0],{extrapolateRight:"clamp"}); const oS = interpolate(op,[0,1],[1.1,1]);
  const eP = interpolate(fl,[S1E-S1S-4,S1E-S1S],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAcc});
  const IMP = 4; const skD = Math.max(0,1-(fl-IMP)/10);
  const skX = fl>=IMP?Math.sin(fl*4.2)*7*skD:0; const skY = fl>=IMP?Math.cos(fl*5.5)*5*skD:0;
  const camX = c.wX+interpolate(op,[0,1],[-40,0])+eP*350+skX;
  const camY = c.wY+interpolate(op,[0,1],[25,0])+eP*-200+skY;
  const camZ = c.wZ*oS*(1+eP*0.15); const camBl = Math.max(oB,eP*12);
  const cOp = interpolate(fl,[0,3],[0.6,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const llP = interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const acP = sp(fl,2,FPS,{stiffness:220,damping:13,mass:1.1});
  const acS = interpolate(acP,[0,1],[2.2,1]); const acO = interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acB = interpolate(acP,[0,0.06,0.3,1],[12,5,0,0],{extrapolateRight:"clamp"});
  const acC = interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const cF = interpolate(fl,[4,7],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const bandP = sp(fl,0,FPS,{stiffness:180,damping:16,mass:0.6});

  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 40%,${BG} 0%,${BG_E} 100%)`,overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camBl>0.1?`blur(${camBl}px)`:undefined,transformOrigin:"540px 960px",opacity:cOp }}>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)" }}>
          <Ghost t="300" f={fl} s="g1a5" fs={450} x={-60} y={200} r={-5} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{ position:"absolute",left:250,top:500,width:500,height:500,borderRadius:"50%",background:`radial-gradient(circle,${ACC}12 0%,transparent 70%)` }} />
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(1.5px)" }}><Grid /><Pend fl={fl} d={6} /></div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)` }}>
          <Dots f={fl} n={18} c={PRI} sp={0.3} sd="s1i5" />
          {/* HERO: Liver CENTER-DOMINANT — 650px (50%+ of frame!) */}
          <div style={{ position:"absolute",left:540-325,top:200,filter:"grayscale(100%) contrast(1.2)",maskImage:MASK,WebkitMaskImage:MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter5-liver.png" width={650} height={650} entrance="scale-up" delay={S1S+1} exitFrame={S1E-2} seed="lv1" shadow />
          </div>
          {/* Green band at y=750 overlapping hero bottom */}
          <div style={{ position:"absolute",left:0,top:750,width:1080,height:160,backgroundColor:ACC,clipPath:`inset(0 ${100-bandP*100}% 0 0)` }} />
          <div style={{ position:"absolute",left:100,top:780,width:350,fontFamily:playfair,fontSize:16,fontStyle:"italic",color:WHITE,opacity:0.5,lineHeight:1.5 }}>
            Le foie possede une capacite de regeneration unique parmi les organes. Meme apres une ablation partielle, il retrouve sa masse initiale.
          </div>
          {/* Lower: progress line */}
          <div style={{ position:"absolute",left:100,top:1500,width:880,height:3 }}>
            <div style={{ width:`${interpolate(fl,[8,28],[0,100],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}%`,height:"100%",backgroundColor:ACC,opacity:0.3,borderRadius:2 }} />
          </div>
          <Reg />
        </div>
        <div style={{ position:"absolute",inset:0 }}>
          {/* "300" CounterRoll accent — text overlapping hero bottom */}
          <div style={{ position:"absolute",top:680,left:80,right:80,textAlign:"center" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{ transform:`scale(${acS})`,opacity:acO,filter:acB>0.1?`blur(${acB}px)`:undefined,transformOrigin:"center center" }}>
                <div style={{ display:"flex",alignItems:"baseline",justifyContent:"center",gap:12 }}>
                  <CounterRoll from={0} to={300} delay={S1S+2} duration={20} fontSize={110} fontWeight={900} fontFamily={inter} color={cF<1?WHITE:PRI} style={{ textShadow:cF>=1?`0 0 60px ${ACC}50, 0 0 120px ${ACC}25`:"none" }} />
                  <span style={{ fontFamily:inter,fontSize:42,fontWeight:700,color:PINK }}>jours</span>
                </div>
              </div>
            </ChromaticAberration>
          </div>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)" }}><Bokeh f={fl} n={6} c={ACC} sd="bk1a5" /></div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═══ S2 — "10 ANS" (split-screen L/R — bone left, text right) ═══
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S2S; if (fl < 0 || frame > S2E + 2) return null;
  const c = cm(fl, "2b5"); const op = sp(fl,0,FPS,{stiffness:100,damping:16,mass:0.9});
  const oB = interpolate(op,[0,1],[4,0],{extrapolateRight:"clamp"}); const oS = interpolate(op,[0,1],[1.12,1]);
  const eP = interpolate(fl,[S2E-S2S-4,S2E-S2S],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAcc});
  const IMP = 6; const skD = Math.max(0,1-(fl-IMP)/10);
  const skX = fl>=IMP?Math.sin(fl*4.2)*8*skD:0; const skY = fl>=IMP?Math.cos(fl*5.5)*6*skD:0;
  const camX = c.wX+interpolate(op,[0,1],[60,0])+eP*-350+skX;
  const camY = c.wY+interpolate(op,[0,1],[-30,0])+eP*250+skY;
  const camZ = c.wZ*oS*(1+eP*0.15); const camBl = Math.max(oB,eP*12);
  const cOp = interpolate(fl,[1,4],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const llP = interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  // Vertical green divider (split-screen — NEW)
  const divP = sp(fl,0,FPS,{stiffness:160,damping:15,mass:0.7});

  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 40%,${BG} 0%,${BG_E} 100%)`,overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camBl>0.1?`blur(${camBl}px)`:undefined,transformOrigin:"540px 960px",opacity:cOp }}>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)" }}>
          <Ghost t="10" f={fl} s="g2b5" fs={600} x={700} y={400} r={5} fontFamily={inter} c="rgba(0,0,0,0.03)" />
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(1.5px)" }}><Grid /></div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)` }}>
          <Dots f={fl} n={14} c={PRI} sp={0.25} sd="s2i5" />
          {/* Vertical green divider — split-screen separator */}
          <div style={{ position:"absolute",left:520,top:150,width:8,height:interpolate(divP,[0,1],[0,1400]),backgroundColor:ACC,opacity:0.7 }} />
          {/* Bone hero LEFT — large 500px */}
          <div style={{ position:"absolute",left:30,top:250,filter:"grayscale(100%) contrast(1.1)",maskImage:MASK,WebkitMaskImage:MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter5-bone.png" width={480} height={600} entrance="slide-up" delay={S2S+1} exitFrame={S2E-2} seed="bn2" shadow />
          </div>
          <div style={{ position:"absolute",left:80,top:1400,width:350,fontFamily:playfair,fontSize:16,fontStyle:"italic",color:SUB,opacity:0.3,lineHeight:1.5 }}>
            Le tissu osseux se renouvelle en permanence par un cycle de resorption et de formation. Les osteoclastes detruisent, les osteoblastes reconstruisent.
          </div>
          {/* Lower: pill labels */}
          <div style={{ position:"absolute",left:560,top:1450,display:"flex",gap:12 }}>
            {["OS","10 ANS","REGEN"].map((t,i) => <div key={i} style={{ padding:"4px 12px",border:`1px solid ${PRI}`,borderRadius:20,fontFamily:inter,fontSize:12,fontWeight:700,color:PRI,opacity:0.25 }}>{t}</div>)}
          </div>
          <Reg />
        </div>
        <div style={{ position:"absolute",inset:0 }}>
          {/* RIGHT SIDE: "squelette" support + "10 ANS" accent */}
          <div style={{ position:"absolute",top:400,left:560,opacity:interpolate(sp(fl,3,FPS,SPRINGS.snappy),[0,0.2],[0,1],{extrapolateRight:"clamp"}) }}>
            <span style={{ fontFamily:inter,fontSize:42,fontWeight:400,color:SUB }}>squelette</span>
          </div>
          <div style={{ position:"absolute",top:500,left:560 }}>
            <SplitReveal text="10 ANS" delay={S2S+5} fontSize={90} fontWeight={900} fontFamily={inter} color={PINK} springConfig={SPRINGS.snappy} />
          </div>
          <div style={{ position:"absolute",top:640,left:560,width:400,opacity:interpolate(sp(fl,10,FPS,SPRINGS.snappy),[0,0.2],[0,1],{extrapolateRight:"clamp"}) }}>
            <span style={{ fontFamily:inter,fontSize:28,fontWeight:400,color:SUB }}>pour se reconstruire</span>
          </div>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)" }}><Bokeh f={fl} n={5} c={PINK} sd="bk2b5" /></div>
      </div>
      <LightLeak progress={llP} color={PINK} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═══ S3 — "CHANTIER" (fullbleed cells bg + text overlay — like a magazine cover) ═══
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S3S; if (fl < 0 || frame > S3E + 2) return null;
  const c = cm(fl,"3c5"); const op = sp(fl,0,FPS,{stiffness:90,damping:17,mass:1.0});
  const oB = interpolate(op,[0,1],[4,0],{extrapolateRight:"clamp"}); const oS = interpolate(op,[0,1],[1.08,1]);
  const eP = interpolate(fl,[S3E-S3S-4,S3E-S3S],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAcc});
  const camX = c.wX+eP*300; const camY = c.wY+interpolate(op,[0,1],[50,0])+eP*-200;
  const camZ = c.wZ*oS*(1+eP*0.15); const camBl = Math.max(oB,eP*10);
  const cOp = interpolate(fl,[1,4],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const llP = interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const acP = sp(fl,3,FPS,{stiffness:220,damping:13,mass:1.1});
  const acS = interpolate(acP,[0,1],[2.2,1]); const acO = interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acB = interpolate(acP,[0,0.06,0.3,1],[12,5,0,0],{extrapolateRight:"clamp"});
  const acC = interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const cF = interpolate(fl,[5,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 40%,${BG} 0%,${BG_E} 100%)`,overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:camBl>0.1?`blur(${camBl}px)`:undefined,transformOrigin:"540px 960px",opacity:cOp }}>
        {/* Z0 — Cells FULLBLEED background (NEW magazine cover layout) */}
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)" }}>
          <Ghost t="∞" f={fl} s="g3c5" fs={400} x={-80} y={500} r={-3} fontFamily={inter} c="rgba(0,0,0,0.04)" />
          <div style={{ position:"absolute",left:100,top:200,width:880,height:1100,filter:"grayscale(100%) contrast(0.8)",opacity:0.2,maskImage:MASK,WebkitMaskImage:MASK }}>
            <AnimatedImage src="generated/glass-shatter-iter5-cells.png" width={880} height={1100} entrance="ken-burns" delay={S3S} kenBurns={{zoomFrom:1,zoomTo:1.15,panX:20,panY:-15}} seed="cl3" restOpacity={0.2} />
          </div>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(1.5px)" }}><Grid /><Pend fl={fl} d={4} /></div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)` }}>
          <Dots f={fl} n={16} c={PRI} sp={0.3} sd="s3i5" />
          {/* Green triangle speech shape */}
          <div style={{ position:"absolute",left:300,top:400,width:700,height:450,backgroundColor:ACC,clipPath:`polygon(0% 15%, 100% 0%, 100% 100%, 0% 85%)`,transform:`scaleX(${interpolate(sp(fl,0,FPS,{stiffness:140,damping:14,mass:0.7}),[0,1],[0,1])})`,transformOrigin:"left center" }} />
          <div style={{ position:"absolute",left:100,top:1350,width:380,fontFamily:playfair,fontSize:16,fontStyle:"italic",color:SUB,opacity:0.3,lineHeight:1.5 }}>
            Le corps humain est une machine de reconstruction perpetuelle, renouvelant ses cellules par milliards chaque jour sans jamais s'arreter.
          </div>
          <div style={{ position:"absolute",left:0,top:1480,width:1080,textAlign:"center" }}><span style={{ fontFamily:inter,fontSize:14,color:PRI,opacity:0.2,letterSpacing:20 }}>• • • • •</span></div>
          <Reg />
        </div>
        <div style={{ position:"absolute",inset:0 }}>
          {/* "CHANTIER" accent — centered on triangle, overlapping cells bg */}
          <div style={{ position:"absolute",top:520,left:80,right:80,textAlign:"center" }}>
            <ChromaticAberration intensity={acC}>
              <div style={{ transform:`scale(${acS})`,opacity:acO,filter:acB>0.1?`blur(${acB}px)`:undefined,transformOrigin:"center center" }}>
                <span style={{ fontFamily:inter,fontSize:100,fontWeight:900,color:cF<1?WHITE:PINK,textShadow:cF>=1?`0 0 60px ${PINK}60, 0 0 120px ${PINK}30`:"none",letterSpacing:-2 }}>CHANTIER</span>
              </div>
            </ChromaticAberration>
          </div>
          <div style={{ position:"absolute",top:660,left:80,right:80,textAlign:"center",opacity:interpolate(sp(fl,8,FPS,SPRINGS.snappy),[0,0.2],[0,1],{extrapolateRight:"clamp"}) }}>
            <span style={{ fontFamily:inter,fontSize:48,fontWeight:700,color:WHITE }}>permanent</span>
          </div>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)" }}><Bokeh f={fl} n={5} c={ACC} sd="bk3c5" /></div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═══ S4 — "JAMAIS" + SHATTER ═══
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S4S; if (fl < 0 || frame > S4E + 2) return null;
  const s5K = frame >= S5S; const c = cm(fl,"4d5");
  const op = sp(fl,0,FPS,{stiffness:80,damping:15,mass:1.1});
  const oB = interpolate(op,[0,1],[4,0],{extrapolateRight:"clamp"}); const oS = interpolate(op,[0,1],[1.06,1]);
  const TRIG = S4S+36; const shOn = frame>=TRIG;
  const skD = shOn?Math.max(0,1-(frame-TRIG)/12):0;
  const skX = shOn?Math.sin(frame*4.2)*10*skD:0; const skY = shOn?Math.cos(frame*5.5)*8*skD:0;
  const camX = c.wX+interpolate(op,[0,1],[-25,0])+skX;
  const camY = c.wY+interpolate(op,[0,1],[15,0])+skY;
  const camZ = c.wZ*oS; const cOp = interpolate(fl,[1,4],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const llP = interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const circP = sp(fl,0,FPS,SPRINGS.elastic); const circS = interpolate(circP,[0,1],[0,1]);
  const circO = s5K?0:(shOn?interpolate(frame,[TRIG,TRIG+3],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}):1);
  const CX=540,CY=680,CR=275;
  const ws = [{t:"ne s'arrête",d:4,sz:42,c:PINK,w:700},{t:"plus",d:8,sz:48,c:WHITE,w:900}];
  const jamP = sp(fl,14,FPS,{stiffness:220,damping:13,mass:1.1});
  const jamC = interpolate(jamP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});

  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 40%,#eae7e2 0%,#b8b5b0 100%)`,overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${c.wR}deg) scale(${camZ})`,filter:oB>0.1?`blur(${oB}px)`:undefined,transformOrigin:"540px 960px",opacity:cOp }}>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)" }}><Ghost t="∞" f={fl} s="g4d5" fs={500} x={250} y={350} r={3} fontFamily={inter} c="rgba(0,0,0,0.03)" /></div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`,filter:"blur(1.5px)" }}><Grid /></div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)` }}>
          <Dots f={fl} n={12} c={PRI} sp={0.2} sd="s4i5" />
          <div style={{ position:"absolute",left:CX-CR,top:CY-CR,width:CR*2,height:CR*2,borderRadius:"50%",backgroundColor:ACC,transform:`scale(${circS})`,opacity:circO,boxShadow:"0 8px 30px rgba(0,0,0,0.3)" }} />
          <Mag x={720} y={360} sz={120} frame={frame} d={S4S} />
          <Mag x={40} y={880} sz={140} frame={frame} d={S4S+3} />
          <Mag x={740} y={920} sz={100} frame={frame} d={S4S+6} />
          <Shatter frame={frame} trig={TRIG} cx={CX} cy={CY} r={CR} />
          <div style={{ position:"absolute",left:100,top:1400,width:380,fontFamily:playfair,fontSize:16,fontStyle:"italic",color:SUB,opacity:0.2,lineHeight:1.5 }}>Le renouvellement cellulaire est le fondement de la vie.</div>
          <Reg />
        </div>
        <div style={{ position:"absolute",inset:0 }}>
          {!s5K && ws.map((w,i) => {
            const wP = sp(fl,w.d,FPS,SPRINGS.snappy); const wO = interpolate(wP,[0,0.2],[0,1],{extrapolateRight:"clamp"});
            const wY = interpolate(wP,[0,1],[20,0]); const sF = shOn?interpolate(frame,[TRIG,TRIG+3],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}):1;
            return <div key={i} style={{ position:"absolute",top:CY-40+i*50,left:CX-120,width:240,textAlign:"center",opacity:wO*sF,transform:`translateY(${wY}px)` }}><span style={{ fontFamily:inter,fontSize:w.sz,fontWeight:w.w,color:w.c }}>{w.t}</span></div>;
          })}
          {!s5K && <div style={{ position:"absolute",top:CY+70,left:0,width:1080,textAlign:"center" }}>
            <ChromaticAberration intensity={jamC}>
              <div style={{ transform:`scale(${interpolate(jamP,[0,1],[2.2,1])})`,opacity:interpolate(jamP,[0,0.06],[0,1],{extrapolateRight:"clamp"})*(shOn?interpolate(frame,[TRIG,TRIG+3],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}):1),filter:interpolate(jamP,[0,0.06,0.3,1],[12,5,0,0],{extrapolateRight:"clamp"})>0.1?`blur(${interpolate(jamP,[0,0.06,0.3,1],[12,5,0,0],{extrapolateRight:"clamp"})}px)`:undefined,transformOrigin:"center center" }}>
                <span style={{ fontFamily:inter,fontSize:70,fontWeight:900,color:WHITE,textShadow:`0 0 60px ${ACC}50, 0 0 120px ${ACC}25` }}>JAMAIS</span>
              </div>
            </ChromaticAberration>
          </div>}
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)" }}><Bokeh f={fl} n={6} c={ACC} sd="bk4d5" /></div>
      </div>
      <LightLeak progress={llP} color={ACC} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

// ═══ S5 — "chantier permanent" (clean) ═══
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const fl = frame - S5S; if (fl < 0 || frame > S5E) return null;
  const c = cm(fl,"5e5"); const op = sp(fl,0,FPS,{stiffness:100,damping:20,mass:0.7});
  const oB = interpolate(op,[0,1],[3,0],{extrapolateRight:"clamp"});
  const cOp = interpolate(fl,[2,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const llP = interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const typeP = interpolate(fl,[2,16],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const typeN = Math.floor(typeP*8);
  const fondP = sp(fl,8,FPS,SPRINGS.snappy); const fondO = interpolate(fondP,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  const fondY = interpolate(fondP,[0,1],[20,0]);
  const atO = interpolate(fl,[14,24],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.16,1,0.3,1)});

  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 50%,#f5f2ed 0%,${BG_E} 100%)`,overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:-120,transform:`translate(${-c.wX}px,${-(c.wY+interpolate(op,[0,1],[-15,0]))}px) rotate(${c.wR}deg) scale(${c.wZ*interpolate(op,[0,1],[1.04,1])})`,filter:oB>0.1?`blur(${oB}px)`:undefined,transformOrigin:"540px 960px",opacity:cOp }}>
        <div style={{ position:"absolute",inset:0,transform:`translate(${c.wX*0.15}px,${c.wY*0.15}px)`,filter:"blur(4px)" }}>
          <div style={{ position:"absolute",left:340,top:750,width:400,height:400,borderRadius:"50%",background:`radial-gradient(circle,${ACC}08 0%,transparent 70%)` }} />
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${c.wX*0.3}px,${c.wY*0.3}px)`,filter:"blur(1.5px)" }}>
          <svg width={1080} height={1920} style={{ position:"absolute",inset:0,pointerEvents:"none" }}>{Array.from({length:13},(_,i) => <line key={`v${i}`} x1={i*89} y1={0} x2={i*89} y2={1920} stroke={PRI} strokeWidth={0.5} opacity={0.03} />)}</svg>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${c.wX*0.55}px,${c.wY*0.55}px)` }}><Dots f={fl} n={8} c={PRI} sp={0.15} sd="s5i5" /></div>
        <div style={{ position:"absolute",inset:0 }}>
          <div style={{ position:"absolute",top:840,left:0,width:1080,textAlign:"center",padding:"0 60px" }}>
            <span style={{ fontFamily:inter,fontSize:52,fontWeight:400,color:SUB }}>{"Chantier".slice(0,typeN)}{typeN<8&&<span style={{opacity:Math.sin(fl*0.5)>0?0.8:0}}>|</span>}</span>
            <div style={{ marginTop:10,opacity:fondO,transform:`translateY(${fondY}px)` }}><span style={{ fontFamily:inter,fontSize:52,fontWeight:900,color:PRI }}>permanent</span></div>
          </div>
          <Swoosh x={310} y={940} w={460} fl={fl} d={10} />
          <div style={{ position:"absolute",top:970,left:0,width:1080,textAlign:"center",opacity:atO }}><span style={{ fontFamily:playfair,fontSize:28,fontStyle:"italic",color:SUB }}>—body loop</span></div>
        </div>
        <div style={{ position:"absolute",inset:0,transform:`translate(${c.wX*-0.3}px,${c.wY*-0.3}px)`,filter:"blur(3px)" }}><Bokeh f={fl} n={4} c={PRI} sd="bk5e5" /></div>
      </div>
      <LightLeak progress={llP} color={WHITE} /><ScanLineFlash progress={llP} /><EdgeBlur /><Grain opacity={0.04} /><Vignette i={0.25} />
    </AbsoluteFill>
  );
};

export const GlassShatterIter5: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background:`radial-gradient(ellipse at 50% 40%,${BG} 0%,${BG_E} 100%)` }}>
      <Scene1 frame={frame} /><Scene2 frame={frame} /><Scene3 frame={frame} />
      <Scene4 frame={frame} /><Scene5 frame={frame} />
    </AbsoluteFill>
  );
};
