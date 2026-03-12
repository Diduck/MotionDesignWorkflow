import React from "react";
import { Composition } from "remotion";
import { EspaceInfini } from "./videos/EspaceInfini";
import { CosmosInexplore } from "./videos/CosmosInexplore";
import { AuDelaEtoiles } from "./videos/AuDelaEtoiles";
import { MondesCachesV2 } from "./videos/MondesCachesV2";
import { Iter1GoldenHustle } from "./videos/Iter1GoldenHustle";
import { Iter1CryptoNarrator } from "./videos/Iter1CryptoNarrator";
import { Iter1GlassShatter } from "./videos/Iter1GlassShatter";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="EspaceInfini" component={EspaceInfini} durationInFrames={264} fps={24} width={1080} height={1920} />
      <Composition id="CosmosInexplore" component={CosmosInexplore} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="AuDelaEtoiles" component={AuDelaEtoiles} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="MondesCachesV2" component={MondesCachesV2} durationInFrames={240} fps={24} width={1080} height={1920} />
      <Composition id="Iter1GoldenHustle" component={Iter1GoldenHustle} durationInFrames={216} fps={24} width={1080} height={1920} />
      <Composition id="Iter1CryptoNarrator" component={Iter1CryptoNarrator} durationInFrames={216} fps={24} width={1080} height={1920} />
      <Composition id="Iter1GlassShatter" component={Iter1GlassShatter} durationInFrames={216} fps={24} width={1080} height={1920} />
    </>
  );
};
