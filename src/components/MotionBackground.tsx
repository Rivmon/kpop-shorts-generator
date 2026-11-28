import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface MotionBackgroundProps {
  primaryColor?: string; // #8B5CF6
  secondaryColor?: string; // #EC4899
  accentColor?: string; // #22D3EE
  mode?: "concert" | "comeback" | "breaking" | "default";
}

export const MotionBackground: React.FC<MotionBackgroundProps> = ({
  primaryColor = "#8B5CF6",
  secondaryColor = "#EC4899",
  accentColor = "#22D3EE",
  mode = "concert",
}) => {
  const frame = useCurrentFrame();

  // Subtle cyclic breathing and rotation
  const pulse = Math.sin(frame / 20) * 0.15 + 1;
  const rotation1 = (frame * 0.8) % 360;
  const rotation2 = (-frame * 0.6) % 360;
  const gridOffsetY = (frame * 3) % 100;

  // Beam sweep
  const beamX = interpolate(Math.sin(frame / 25), [-1, 1], [-200, 1280]);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#09090B",
        zIndex: 0,
      }}
    >
      {/* Dynamic Radial Ambient Lights */}
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: "10%",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${secondaryColor}66 0%, transparent 70%)`,
          transform: `scale(${pulse})`,
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "40%",
          right: "-20%",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${primaryColor}77 0%, transparent 70%)`,
          transform: `scale(${1 / pulse})`,
          filter: "blur(70px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "5%",
          left: "-10%",
          width: 850,
          height: 850,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}55 0%, transparent 70%)`,
          filter: "blur(60px)",
        }}
      />

      {/* Sweeping Concert Spotlight Laser */}
      {mode === "concert" && (
        <>
          <div
            style={{
              position: "absolute",
              top: -100,
              left: beamX,
              width: 140,
              height: 2200,
              background: `linear-gradient(180deg, ${accentColor}AA 0%, ${accentColor}00 80%)`,
              transform: `rotate(${rotation1 * 0.1 - 15}deg)`,
              transformOrigin: "top center",
              filter: "blur(18px)",
              opacity: 0.65,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -100,
              right: beamX * 0.8,
              width: 140,
              height: 2200,
              background: `linear-gradient(180deg, ${secondaryColor}AA 0%, ${secondaryColor}00 80%)`,
              transform: `rotate(${rotation2 * 0.1 + 15}deg)`,
              transformOrigin: "top center",
              filter: "blur(20px)",
              opacity: 0.6,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* Y2K Retro Perspective Grid at Bottom (Floor effect) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 600,
          perspective: 350,
          overflow: "hidden",
          opacity: 0.28,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "200%",
            left: "-50%",
            height: "100%",
            transform: "rotateX(75deg)",
            backgroundImage: `
              linear-gradient(to right, ${primaryColor} 2px, transparent 2px),
              linear-gradient(to bottom, ${accentColor} 2px, transparent 2px)
            `,
            backgroundSize: `80px 80px`,
            backgroundPosition: `0px ${gridOffsetY}px`,
          }}
        />
      </div>

      {/* Hologram Dust / Light Particles */}
      {[...Array(12)].map((_, i) => {
        const x = (i * 97 + frame * (1 + (i % 3) * 0.5)) % 1080;
        const y = (i * 163 + frame * 0.8) % 1920;
        const size = (i % 4) * 3 + 4;
        const color = i % 2 === 0 ? accentColor : secondaryColor;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: y,
              left: x,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}`,
              opacity: 0.75,
            }}
          />
        );
      })}
    </div>
  );
};
