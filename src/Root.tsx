import React from "react";
import { Composition } from "remotion";
import { EspaceInfini } from "./videos/EspaceInfini";
import { CosmosInexplore } from "./videos/CosmosInexplore";
import { AuDelaEtoiles } from "./videos/AuDelaEtoiles";
import { MondesCachesV2 } from "./videos/MondesCachesV2";
import { Iter2GoldenHustle } from "./videos/Iter2GoldenHustle";
import { Iter2CryptoNarrator } from "./videos/Iter2CryptoNarrator";
import { Iter2GlassShatter } from "./videos/Iter2GlassShatter";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="EspaceInfini" component={EspaceInfini} durationInFrames={264} fps={24} width={1080} height={1920} />
      <Composition id="CosmosInexplore" component={CosmosInexplore} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="AuDelaEtoiles" component={AuDelaEtoiles} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="MondesCachesV2" component={MondesCachesV2} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="Iter2GoldenHustle" component={Iter2GoldenHustle} durationInFrames={216} fps={24} width={1080} height={1920} />
      <Composition id="Iter2CryptoNarrator" component={Iter2CryptoNarrator} durationInFrames={216} fps={24} width={1080} height={1920} />
      <Composition id="Iter2GlassShatter" component={Iter2GlassShatter} durationInFrames={216} fps={24} width={1080} height={1920} />
    </>
  );
};
