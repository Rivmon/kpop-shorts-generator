import React from "react";
import { CompositionProps } from "../types";
import { BaseTemplateShell } from "./BaseTemplateShell";

export const EntertainmentTemplate: React.FC<CompositionProps> = (props) => (
  <BaseTemplateShell
    {...props}
    activeTemplate="entertainment"
    primaryColor="#38BDF8"
    secondaryColor="#F472B6"
    accentColor="#A78BFA"
    bgMode="default"
  />
);
