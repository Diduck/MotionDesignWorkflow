import React from "react";
import { Composition } from "remotion";

/**
 * Root — Registry des compositions Remotion.
 *
 * Les nouvelles vidéos sont ajoutées automatiquement par le pipeline
 * /create-animation et /from-transcript.
 *
 * Fichiers de référence (NON enregistrés ici, juste pour étude) :
 *   src/videos/CashflowErreurV6.tsx — exemple de structure 3 scènes
 */

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Les compositions sont ajoutées ici par le pipeline */}
    </>
  );
};
