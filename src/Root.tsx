import React from "react";
import { Composition } from "remotion";
import { CashflowErreurV6 } from "./videos/CashflowErreurV6";
import { TestWorkflowV1 } from "./videos/TestWorkflowV1";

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
      <Composition
        id="TestWorkflowV1"
        component={TestWorkflowV1}
        durationInFrames={144}
        fps={24}
        width={1080}
        height={1920}
      />
    </>
  );
};
