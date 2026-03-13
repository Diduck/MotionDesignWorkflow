/**
 * BitcoinExplosion — Crypto-Narrator template (dark + blue/gold glow)
 * Subject: "Bitcoin va exploser en 2026 — prépare-toi pour $1M"
 * SAME template as CerveauFascinant (iter2) but COMPLETELY different content
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { sp, eOut, eOutBack, eAccel } from "../lib/design";
import { Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh, LightLeak, ChromaticAberration, ScanLineFlash } from "../lib/effects";
import { SplitReveal, TextScramble, Typewriter } from "../lib/toolkit";

const BG="#0a0e1a",BG2="#1a2340",GOLD="#c8a832",BTC="#f7931a",GLOW="#40b0ff",GREEN="#4CAF50",TX="#ffffff",TXM="#8899aa";
const {fontFamily:INTER}=loadInter("normal",{weights:["300","700","900"],subsets:["latin"]});
const gG=`drop-shadow(0 0 12px ${GOLD}) drop-shadow(0 0 24px rgba(200,168,50,0.3))`;
const DarkBg:React.FC<{c?:string}>=({c="50% 20%"})=><div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at ${c},${BG2},${BG})`}}/>;

/* Bitcoin coin — large gold circle */
const BitcoinCoin:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,3,fps,{stiffness:40,damping:16,mass:1.3});
  const s=interpolate(p,[0,1],[0.5,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const rot=Math.sin(fl*0.03)*3;
  return(
    <div style={{position:"absolute",left:315,top:200,width:450,height:450,opacity:op,
      transform:`scale(${s}) rotate(${rot}deg)`}}>
      {/* Outer ring */}
      <div style={{position:"absolute",inset:0,borderRadius:"50%",
        border:`4px solid ${GOLD}`,boxShadow:`0 0 40px ${GOLD}40, 0 0 80px ${GOLD}20, inset 0 0 40px ${GOLD}15`,
        background:`radial-gradient(circle at 40% 35%,${BTC},#c87a10 60%,#8a5a0a)`}}/>
      {/* B symbol */}
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:180,fontFamily:INTER,fontWeight:900,color:TX,
          textShadow:`0 0 20px rgba(255,255,255,0.5)`}}>₿</span>
      </div>
      {/* Metallic ring highlights */}
      <svg width={450} height={450} style={{position:"absolute",inset:0}}>
        <circle cx={225} cy={225} r={218} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.4}/>
        <circle cx={225} cy={225} r={210} fill="none" stroke={GOLD} strokeWidth={0.5} opacity={0.2}/>
      </svg>
    </div>);
};

/* Exponential price chart — green line, fills HAUTE+MÉDIANE */
const PriceChart:React.FC<{fl:number}>=({fl})=>{
  const totalLen=2500;
  const drawn=interpolate(fl,[6,28],[totalLen,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const op=interpolate(fl,[6,10],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(
    <svg width={1080} height={1920} style={{position:"absolute",inset:0,pointerEvents:"none",opacity:op}}>
      {/* Exponential curve from bottom-left to upper-right */}
      <path d="M100,1000 Q200,980 300,950 Q400,900 500,800 Q600,650 700,450 Q800,300 900,200"
        fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round"
        strokeDasharray={totalLen} strokeDashoffset={drawn}
        style={{filter:`drop-shadow(0 0 8px ${GREEN}40)`}}/>
      {/* Fill under curve */}
      <path d="M100,1000 Q200,980 300,950 Q400,900 500,800 Q600,650 700,450 Q800,300 900,200 L900,1000Z"
        fill={`${GREEN}08`} opacity={drawn<totalLen*0.3?1:0}/>
    </svg>);
};

/* Coin stacks — 3 gold cylinders at MÉDIANE→BASSE transition */
const CoinStacks:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const stacks=[
    {x:200,h:80,d:16},{x:500,h:120,d:19},{x:800,h:160,d:22},
  ];
  return(<>{stacks.map((s,i)=>{
    const p=sp(fl,s.d,fps,{stiffness:100,damping:16,mass:0.9});
    const scaleY=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",left:s.x-30,top:1100-s.h,width:60,height:s.h,opacity:op,
      transform:`scaleY(${scaleY})`,transformOrigin:"bottom center",
      background:`linear-gradient(180deg,${GOLD},#8a5a0a)`,borderRadius:"4px 4px 0 0",
      boxShadow:`0 0 12px ${GOLD}30`}}>
      {/* Coin lines */}
      {Array.from({length:Math.floor(s.h/15)},(_,j)=>
        <div key={j} style={{position:"absolute",top:j*15,left:0,right:0,height:1,backgroundColor:`${TX}15`}}/>)}
    </div>;
  })}</>);
};

/* Scissors cutting chain — HALVING visual */
const ScissorsChain:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:50,damping:18,mass:1.2});
  const s=interpolate(p,[0,1],[0.6,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
  const cutP=interpolate(fl,[12,18],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const scissorAngle=cutP*25;
  return(
    <div style={{position:"absolute",left:290,top:180,width:500,height:400,opacity:op,transform:`scale(${s})`}}>
      <svg width={500} height={400} viewBox="0 0 250 200">
        {/* Chain links */}
        {Array.from({length:7},(_,i)=>{
          const cx=30+i*30;const broken=i===3&&cutP>0.5;
          const dx=broken?(i<3?-cutP*20:cutP*20):0;
          return<ellipse key={i} cx={cx+dx} cy={100} rx={12} ry={8} fill="none" stroke={GLOW} strokeWidth={2}
            opacity={broken?0.3:0.7} style={{filter:`drop-shadow(0 0 4px ${GLOW}40)`}}/>;
        })}
        {/* Scissors */}
        <g transform={`translate(90,60) rotate(${-scissorAngle})`}>
          <path d="M0,0 L40,30" stroke={GOLD} strokeWidth={3} strokeLinecap="round"/>
          <circle cx={0} cy={0} r={5} fill={GOLD}/>
        </g>
        <g transform={`translate(90,140) rotate(${scissorAngle})`}>
          <path d="M0,0 L40,-30" stroke={GOLD} strokeWidth={3} strokeLinecap="round"/>
          <circle cx={0} cy={0} r={5} fill={GOLD}/>
        </g>
      </svg>
    </div>);
};

/* Supply staircase chart — 4 descending steps */
const SupplyStairs:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const steps=[
    {x:120,y:400,w:200,h:150,label:"2012",d:6},
    {x:320,y:550,w:200,h:150,label:"2016",d:9},
    {x:520,y:700,w:200,h:150,label:"2020",d:12},
    {x:720,y:850,w:200,h:150,label:"2024",d:15},
  ];
  return(<>{steps.map((st,i)=>{
    const p=sp(fl,st.d,fps,{stiffness:80,damping:18,mass:1});
    const scaleX=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<React.Fragment key={i}>
      <div style={{position:"absolute",left:st.x,top:st.y,width:st.w*scaleX,height:st.h,
        backgroundColor:`${GLOW}15`,borderLeft:`2px solid ${GLOW}40`,borderTop:`2px solid ${GLOW}40`,
        opacity:op}}/>
      {/* Date label */}
      <div style={{position:"absolute",left:st.x+st.w/2-20,top:st.y+st.h+5,opacity:op*0.6}}>
        <span style={{fontSize:16,fontFamily:INTER,fontWeight:300,color:TXM}}>{st.label}</span>
      </div>
    </React.Fragment>;
  })}</>);
};

/* Upward arrow — gold, pulsing */
const UpArrow:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,18,fps,{stiffness:100,damping:14,mass:0.8});
  const s=interpolate(p,[0,1],[0,1],{extrapolateRight:"clamp"});
  const pulse=0.7+Math.sin(fl*0.12)*0.3;
  return(
    <svg width={80} height={250} viewBox="0 0 40 125" style={{position:"absolute",left:500,top:900,
      transform:`scale(${s})`,opacity:pulse}}>
      <path d="M20,125 L20,20 M5,40 L20,10 L35,40" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round"
        style={{filter:gG}}/>
    </svg>);
};

/* Rocket SVG — spans HAUTE+MÉDIANE */
const Rocket:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,2,fps,{stiffness:25,damping:16,mass:1.5});
  const slideY=interpolate(p,[0,1],[400,0],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.12],[0,1],{extrapolateRight:"clamp"});
  const wobble=Math.sin(fl*0.08)*3;
  const flameH=30+Math.sin(fl*0.4)*15;
  return(
    <div style={{position:"absolute",left:390,top:200+slideY,opacity:op,transform:`rotate(${wobble}deg)`,transformOrigin:"center bottom"}}>
      <svg width={300} height={800} viewBox="0 0 150 400">
        {/* Body */}
        <path d="M75,10 Q55,50 50,120 L50,300 Q50,340 75,350 Q100,340 100,300 L100,120 Q95,50 75,10Z"
          fill={`${GLOW}20`} stroke={GLOW} strokeWidth={2}
          style={{filter:`drop-shadow(0 0 12px ${GLOW}50)`}}/>
        {/* Window */}
        <circle cx={75} cy={140} r={20} fill={`${GLOW}30`} stroke={TX} strokeWidth={1.5}/>
        {/* Fins */}
        <path d="M50,280 L20,340 L50,320" fill={GOLD} opacity={0.6}/>
        <path d="M100,280 L130,340 L100,320" fill={GOLD} opacity={0.6}/>
        {/* Flame */}
        <ellipse cx={75} cy={355+flameH*0.3} rx={20} ry={flameH} fill={BTC} opacity={0.8}
          style={{filter:`drop-shadow(0 0 16px ${BTC})`}}/>
        <ellipse cx={75} cy={355+flameH*0.2} rx={10} ry={flameH*0.6} fill={GOLD} opacity={0.9}/>
      </svg>
    </div>);
};

/* Stars — 20 small dots scattered */
const Stars:React.FC<{fl:number}>=({fl})=>{
  if(fl<6)return null;
  const op=interpolate(fl,[6,12],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return(<div style={{position:"absolute",inset:0,opacity:op,pointerEvents:"none"}}>
    {Array.from({length:20},(_,i)=>{
      const sx=noise2D(`st${i}x`,0,i)*400+540;
      const sy=noise2D(`st${i}y`,0,i+20)*600+400;
      const sz=3+Math.abs(noise2D(`st${i}s`,0,i+40))*5;
      const pulse=0.3+Math.sin(fl*0.15+i*1.3)*0.7;
      return<div key={i} style={{position:"absolute",left:sx,top:sy,width:sz,height:sz,borderRadius:"50%",
        backgroundColor:i%3===0?GOLD:TX,opacity:pulse*0.6,
        boxShadow:`0 0 ${sz*2}px ${i%3===0?GOLD:TX}40`}}/>;
    })}
  </div>);
};

/* Moon crescent */
const Moon:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const p=sp(fl,12,fps,{stiffness:60,damping:18,mass:1.1});
  const s=interpolate(p,[0,1],[0.4,1],{extrapolateRight:"clamp"});
  const op=interpolate(p,[0,0.2],[0,1],{extrapolateRight:"clamp"});
  return(
    <svg width={200} height={200} viewBox="0 0 100 100"
      style={{position:"absolute",left:750,top:150,opacity:op,transform:`scale(${s})`}}>
      <path d="M50,5 A45,45 0 1,1 50,95 A30,30 0 1,0 50,5Z" fill={GOLD} opacity={0.8}
        style={{filter:gG}}/>
    </svg>);
};

/* Stat badges — x10, x50, x100 */
const StatBadges:React.FC<{fl:number;fps:number}>=({fl,fps})=>{
  const badges=[{label:"x10",y:500,d:18},{label:"x50",y:700,d:21},{label:"x100",y:900,d:24}];
  return(<>{badges.map((b,i)=>{
    const p=sp(fl,b.d,fps,{stiffness:120,damping:14,mass:0.8});
    const slideX=interpolate(p,[0,1],[-200,0],{extrapolateRight:"clamp"});
    const op=interpolate(p,[0,0.15],[0,1],{extrapolateRight:"clamp"});
    return<div key={i} style={{position:"absolute",left:100+slideX,top:b.y,
      padding:"8px 20px",borderRadius:20,border:`2px solid ${GOLD}60`,backgroundColor:`${BG2}cc`,
      opacity:op}}>
      <span style={{fontSize:32,fontFamily:INTER,fontWeight:900,color:GOLD}}>{b.label}</span>
    </div>;
  })}</>);
};

/* ═══ SCENE 1 — "$1 MILLION" + Bitcoin coin + price chart + coin stacks ═══ */
const Scene1:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const END=72;if(frame>END)return null;const fl=frame;
  const wX=noise2D("b1x",fl*0.012,0)*6,wY=noise2D("b1y",fl*0.01,0.5)*4;
  const wR=noise2D("b1r",fl*0.008,0.2)*0.3,wZ=1+Math.sin(fl*0.05)*0.003;
  const oP=sp(fl,0,fps,{stiffness:35,damping:18,mass:1.4});
  const oS=interpolate(oP,[0,1],[1.12,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[-50,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.15,1],[12,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*-350,eB=eP*18;
  const skD=Math.max(0,1-(fl-26)/8),skX=fl>=26?Math.sin(fl*3.5)*8*skD:0;
  const camX=wX+eX+skX,camY=wY+oY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:180,damping:12,mass:1.1});
  const acScale=interpolate(acP,[0,1],[2,1]);
  const acOp=interpolate(acP,[0,0.06],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[10,3,0,0],{extrapolateRight:"clamp"});
  const acChroma=interpolate(acP,[0,0.12,0.4,1],[0.7,0.3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,6],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  const price=Math.min(1000000,Math.round(interpolate(fl,[10,24],[150000,1000000],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})));
  const priceStr=`$${(price/1000).toFixed(0)}K`;

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><DarkBg/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="$1M" f={fl} s="b1g" fs={400} x={50} y={300} r={-3} c={`${GOLD}06`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <PriceChart fl={fl}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={8} c={GOLD} sp={0.3} sd="b1d"/>
          <BitcoinCoin fl={fl} fps={fps}/>
          {/* Price counter at y=750 — MÉDIANE ✅ */}
          {fl>=10&&<div style={{position:"absolute",left:540-120,top:750,width:240,textAlign:"center"}}>
            <span style={{fontSize:72,fontFamily:INTER,fontWeight:900,color:GOLD,
              textShadow:`0 0 16px ${GOLD}40`}}>{price>=1000000?"$1M":priceStr}</span>
          </div>}
          <CoinStacks fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>prépare-toi pour</span>
          </div>
          <ChromaticAberration intensity={acChroma}><div style={{
            position:"absolute",top:1420,left:80,right:80,textAlign:"center",
            transform:`scale(${acScale})`,opacity:acOp,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center",
          }}>
            <span style={{fontSize:120,fontFamily:INTER,fontWeight:900,color:fl>=26?GOLD:TX,
              textShadow:fl>=26?`0 0 40px ${GOLD}50, 0 0 80px ${GOLD}25`:"none"}}>$1 MILLION</span>
          </div></ChromaticAberration>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GOLD} sd="b1b"/></div>
      </div>
      <LightLeak progress={llP} color={GOLD}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 2 — "HALVING" + scissors/chain + supply stairs + up arrow ═══ */
const Scene2:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=68,END=144;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("b2x",fl*0.01,0)*5,wY=noise2D("b2y",fl*0.008,0.5)*4;
  const wR=noise2D("b2r",fl*0.006,0.3)*0.25,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:45,damping:20,mass:1.2});
  const oS=interpolate(oP,[0,1],[1.1,1],{extrapolateRight:"clamp"});
  const oX=interpolate(oP,[0,1],[50,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-8,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:eAccel});
  const eX=eP*-300,eY=eP*200,eB=eP*16;
  const skD=Math.max(0,1-(fl-26)/10),skX=fl>=26?Math.sin(fl*3.8)*7*skD:0;
  const camX=wX+oX+eX+skX,camY=wY+eY,camZ=wZ*oS*(1+eP*0.06),camB=Math.max(oB,eB);

  const acP=sp(fl,26,fps,{stiffness:160,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:22,mass:1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden"}}><DarkBg c="50% 50%"/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="HALVING" f={fl} s="b2g" fs={200} x={-20} y={280} r={3} c={`${GLOW}06`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.3}px,${camY*0.3}px)`}}>
          <SupplyStairs fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={GLOW} sp={0.25} sd="b2d"/>
          <ScissorsChain fl={fl} fps={fps}/>
          <UpArrow fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>l&apos;offre diminue</span>
          </div>
          <div style={{position:"absolute",top:1420,left:80,right:80,textAlign:"center",opacity:acOp,
            transform:`scale(${acScale})`,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center"}}>
            <SplitReveal text="HALVING" delay={26} fontSize={120} fontWeight={900} fontFamily={INTER}
              color={fl>=26?GLOW:TX} style={{textShadow:fl>=26?`0 0 30px ${GLOW}40`:"none"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GLOW} sd="b2b"/></div>
      </div>
      <LightLeak progress={llP} color={GLOW}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

/* ═══ SCENE 3 — "ACHETER" + rocket + stars + moon + stat badges ═══ */
const Scene3:React.FC<{frame:number;fps:number}>=({frame,fps})=>{
  const START=140,END=216;if(frame<START-1||frame>END)return null;const fl=Math.max(0,frame-START);
  const wX=noise2D("b3x",fl*0.01,0)*4,wY=noise2D("b3y",fl*0.008,0.4)*3;
  const wR=noise2D("b3r",fl*0.006,0.5)*0.2,wZ=1+Math.sin(fl*0.04)*0.002;
  const oP=sp(fl,0,fps,{stiffness:30,damping:18,mass:1.5});
  const oS=interpolate(oP,[0,1],[1.08,1],{extrapolateRight:"clamp"});
  const oY=interpolate(oP,[0,1],[60,0],{extrapolateRight:"clamp",easing:eOut});
  const oB=interpolate(oP,[0,0.12,1],[10,2,0],{extrapolateRight:"clamp"});
  const eP=interpolate(frame,[END-16,END],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.bezier(0.4,0,0.2,1)});
  const eOp=interpolate(eP,[0.3,1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const camX=wX,camY=wY+oY,camZ=wZ*oS,camB=Math.max(oB,eP>0.3?eP*6:0);

  const acP=sp(fl,26,fps,{stiffness:140,damping:14,mass:1.2});
  const acScale=interpolate(acP,[0,1],[1.8,1]);
  const acOp=interpolate(acP,[0,0.08],[0,1],{extrapolateRight:"clamp"});
  const acBlur=interpolate(acP,[0,0.06,0.3,1],[8,3,0,0],{extrapolateRight:"clamp"});
  const tP=sp(fl,22,fps,{stiffness:80,damping:20,mass:1.1});
  const tOp=interpolate(tP,[0,0.3],[0,1],{extrapolateRight:"clamp"});
  const llP=interpolate(fl,[0,8],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});

  return(
    <AbsoluteFill style={{overflow:"hidden",opacity:eOp}}><DarkBg c="50% 60%"/>
      <div style={{position:"absolute",inset:-120,transform:`translate(${-camX}px,${-camY}px) rotate(${wR}deg) scale(${camZ})`,filter:camB>0.1?`blur(${camB}px)`:undefined,transformOrigin:"540px 960px"}}>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.15}px,${camY*0.15}px)`,filter:"blur(4px)"}}>
          <Ghost t="NOW" f={fl} s="b3g" fs={350} x={200} y={300} r={-2} c={`${GOLD}06`} fontFamily={INTER}/>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*0.55}px,${camY*0.55}px)`}}>
          <Dots f={fl} n={6} c={GOLD} sp={0.2} sd="b3d"/>
          <Rocket fl={fl} fps={fps}/>
          <Stars fl={fl}/>
          <Moon fl={fl} fps={fps}/>
          <StatBadges fl={fl} fps={fps}/>
        </div>
        <div style={{position:"absolute",inset:0}}>
          <div style={{position:"absolute",top:1320,left:80,right:80,textAlign:"center",opacity:tOp}}>
            <span style={{fontSize:28,fontFamily:INTER,fontWeight:300,color:TXM,letterSpacing:"0.1em"}}>c&apos;est le moment d&apos;</span>
          </div>
          <div style={{position:"absolute",top:1420,left:80,right:80,textAlign:"center",opacity:acOp,
            transform:`scale(${acScale})`,filter:acBlur>0.1?`blur(${acBlur}px)`:undefined,
            transformOrigin:"center center"}}>
            <TextScramble text="ACHETER" delay={26} fontSize={120} fontWeight={900} fontFamily={INTER}
              color={fl>=26?GOLD:TX} style={{textShadow:fl>=26?`0 0 30px ${GOLD}40`:"none"}}/>
          </div>
          <div style={{position:"absolute",top:1560,left:80,right:80,textAlign:"center"}}>
            <Typewriter text="avant qu'il soit trop tard" delay={30} speed={2} fontSize={24} fontWeight={300}
              fontFamily={INTER} color={TXM} cursorColor={GOLD} style={{display:"inline-block",letterSpacing:"0.06em"}}/>
          </div>
        </div>
        <div style={{position:"absolute",inset:0,transform:`translate(${camX*-0.3}px,${camY*-0.3}px)`,filter:"blur(3px)"}}><Bokeh f={fl} n={4} c={GOLD} sd="b3b"/></div>
      </div>
      <LightLeak progress={llP} color={GOLD}/><ScanLineFlash progress={llP}/>
      <EdgeBlur intensity={20} color="rgba(10,14,26,0.6)"/><Grain opacity={0.03}/><Vignette i={0.6}/>
    </AbsoluteFill>);
};

export const BitcoinExplosion:React.FC=()=>{const f=useCurrentFrame();const{fps}=useVideoConfig();return(
  <AbsoluteFill style={{backgroundColor:BG}}><Scene1 frame={f} fps={fps}/><Scene2 frame={f} fps={fps}/><Scene3 frame={f} fps={fps}/></AbsoluteFill>);};
