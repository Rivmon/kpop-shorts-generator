import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const ComebackTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="comeback"
    primaryColor="#EC4899"
    secondaryColor="#FACC15"
    accentColor="#06B6D4"
    bgMode="comeback"
  />
);
