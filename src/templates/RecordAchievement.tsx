import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const RecordAchievementTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="record-achievement"
    primaryColor="#EAB308"
    secondaryColor="#10B981"
    accentColor="#8B5CF6"
    bgMode="concert"
  />
);
