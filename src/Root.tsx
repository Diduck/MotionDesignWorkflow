import React from "react";
import { Composition } from "remotion";
import { CashflowErreurV6 } from "./videos/CashflowErreurV6";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CashflowErreurV6"
        component={CashflowErreurV6}
        durationInFrames={144}
        fps={24}
        width={1080}
        height={1920}
      />
    </>
  );
};
