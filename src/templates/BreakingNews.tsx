import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const BreakingNewsTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="breaking-news"
    primaryColor="#EF4444"
    secondaryColor="#F59E0B"
    accentColor="#38BDF8"
    bgMode="breaking"
  />
);
