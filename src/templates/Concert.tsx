import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const ConcertTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="concert"
    primaryColor="#8B5CF6"
    secondaryColor="#EC4899"
    accentColor="#22D3EE"
    bgMode="concert"
  />
);
