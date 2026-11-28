import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const SeriousNewsTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="serious-news"
    primaryColor="#64748B"
    secondaryColor="#94A3B8"
    accentColor="#38BDF8"
    bgMode="none"
    bgmVolumeMultiplier={0.5}
  />
);
