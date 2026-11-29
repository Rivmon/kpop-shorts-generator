import React from "react";
import { Audio, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneScript, StyleConfig } from "../../types";
import { CutFlashOverlay, resolveSrc, usePunchMotion } from "../sceneUtils";
import { LongformCaption } from "./LongformCaption";

interface LongformSceneProps {
  scene: SceneScript;
  styleConfig: StyleConfig;
  index: number;
  headline: string;
}

const SceneAudio: React.FC<{ scene: SceneScript; styleConfig: StyleConfig }> = ({
  scene,
  styleConfig,
}) => (
  <>
    {scene.audioPath && (
      <Audio src={resolveSrc(scene.audioPath)} volume={styleConfig.audio?.ttsVolume ?? 1.0} />
    )}
    {scene.sfxPath && (
      <Audio src={resolveSrc(scene.sfxPath)} volume={styleConfig.audio?.sfxVolume ?? 0.5} />
    )}
  </>
);

/** 1. Chapter Title Card (e.g. "HYBE vs JYP, 실적 차이는?") */
export const ChapterScene: React.FC<LongformSceneProps> = ({ scene, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = styleConfig;

  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const text = scene.narration || scene.japaneseText;

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 50% 45%, #1E1B4B 0%, #09090B 72%)",
      }}
    >
      {scene.badge && (
        <div
          style={{
            marginBottom: 22,
            padding: "8px 28px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
            color: "#FFFFFF",
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: "0.14em",
            border: "2px solid #FFFFFF",
            transform: `scale(${pop})`,
          }}
        >
          {scene.badge}
        </div>
      )}
      <h2
        style={{
          fontSize: 78,
          fontWeight: 900,
          color: "#FFFFFF",
          textAlign: "center",
          maxWidth: 1500,
          margin: 0,
          lineHeight: 1.25,
          transform: `scale(${pop})`,
          textShadow: `0 6px 0 #000, 0 0 40px ${colors.accent}88`,
        }}
      >
        {scene.title || text}
      </h2>
      {text && scene.title && <LongformCaption text={text} words={scene.words} styleConfig={styleConfig} />}
      <CutFlashOverlay color={colors.accent} />
      <SceneAudio scene={scene} styleConfig={styleConfig} />
    </div>
  );
};

/** 2. Animated Bar Chart Scene */
export const ChartScene: React.FC<LongformSceneProps> = ({ scene, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = styleConfig;
  const chart = scene.chartData;
  const text = scene.narration || scene.japaneseText;

  const grow = interpolate(
    spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 15, stiffness: 110 } }),
    [0, 1],
    [0, 1]
  );

  const items = chart?.items || [];
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        padding: "90px 90px 150px",
        display: "flex",
        gap: 56,
        alignItems: "center",
        background: "linear-gradient(135deg, #09090B 0%, #141225 100%)",
      }}
    >
      {/* Left: Title & Callout */}
      <div style={{ flex: "0 0 38%", display: "flex", flexDirection: "column", gap: 22 }}>
        {scene.badge && (
          <span
            style={{
              alignSelf: "flex-start",
              background: colors.primary,
              color: "#FFFFFF",
              padding: "8px 22px",
              borderRadius: 10,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            {scene.badge}
          </span>
        )}
        <h2
          style={{
            margin: 0,
            fontSize: 54,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.25,
          }}
        >
          {chart?.title || scene.title}
        </h2>
        {scene.callout && (
          <div
            style={{
              marginTop: 8,
              padding: "18px 24px",
              borderRadius: 16,
              border: "4px solid #EF4444",
              background: "rgba(239, 68, 68, 0.14)",
              color: "#FACC15",
              fontSize: 34,
              fontWeight: 900,
              boxShadow: "0 10px 28px rgba(239,68,68,0.3)",
            }}
          >
            {scene.callout}
          </div>
        )}
      </div>

      {/* Right: Animated Bar Chart Card */}
      <div
        style={{
          flex: 1,
          height: "100%",
          background: "rgba(255,255,255,0.04)",
          border: "2px solid rgba(255,255,255,0.16)",
          borderRadius: 28,
          padding: "44px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
        {chart?.unit && (
          <div style={{ color: colors.subtext, fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
            단위: {chart.unit}
          </div>
        )}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            gap: 28,
          }}
        >
          {items.map((item, idx) => {
            const isHighlighted = chart?.highlightIndex === idx;
            const barH = Math.max(12, (item.value / maxVal) * 440 * grow);
            const barColor =
              item.color || (isHighlighted ? colors.accent : "#64748B");
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                }}
              >
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 900,
                    color: isHighlighted ? "#FACC15" : "#FFFFFF",
                    marginBottom: 12,
                  }}
                >
                  {item.displayValue || Math.round(item.value * grow).toLocaleString()}
                </span>
                <div
                  style={{
                    width: "72%",
                    maxWidth: 140,
                    height: barH,
                    borderRadius: "14px 14px 4px 4px",
                    background: barColor,
                    border: isHighlighted ? "4px solid #EF4444" : "none",
                    boxShadow: isHighlighted ? `0 0 28px ${colors.accent}88` : "none",
                  }}
                />
                <span
                  style={{
                    marginTop: 14,
                    fontSize: 24,
                    fontWeight: 800,
                    color: isHighlighted ? "#FFFFFF" : colors.subtext,
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <LongformCaption text={text} words={scene.words} styleConfig={styleConfig} />
      <CutFlashOverlay />
      <SceneAudio scene={scene} styleConfig={styleConfig} />
    </div>
  );
};

/** 3. Data Comparison Table Scene */
export const TableScene: React.FC<LongformSceneProps> = ({ scene, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = styleConfig;
  const table = scene.tableData;
  const text = scene.narration || scene.japaneseText;

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        padding: "85px 100px 150px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "linear-gradient(135deg, #09090B 0%, #16132B 100%)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          marginBottom: 28,
          transform: `scale(${enter})`,
        }}
      >
        {scene.badge && (
          <span
            style={{
              background: colors.secondary,
              color: "#FFFFFF",
              padding: "6px 20px",
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            {scene.badge}
          </span>
        )}
        <h2 style={{ margin: 0, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
          {table?.title || scene.title}
        </h2>
      </div>

      {table && (
        <div
          style={{
            width: "100%",
            background: "rgba(255,255,255,0.05)",
            border: "2px solid rgba(255,255,255,0.18)",
            borderRadius: 24,
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
            transform: `scale(${enter})`,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${table.headers.length}, 1fr)`,
              background: "rgba(139, 92, 246, 0.28)",
              borderBottom: "2px solid rgba(255,255,255,0.2)",
              padding: "20px 24px",
            }}
          >
            {table.headers.map((h, i) => (
              <div
                key={i}
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: table.highlightCol === i ? "#FACC15" : "#FFFFFF",
                  textAlign: i === 0 ? "left" : "center",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {/* Rows */}
          {table.rows.map((row, rIdx) => (
            <div
              key={rIdx}
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${table.headers.length}, 1fr)`,
                padding: "18px 24px",
                borderBottom: rIdx < table.rows.length - 1 ? "1px solid rgba(255,255,255,0.1)" : "none",
                background: rIdx % 2 === 1 ? "rgba(255,255,255,0.02)" : "transparent",
              }}
            >
              {row.map((cell, cIdx) => {
                const isHl = table.highlightCol === cIdx;
                return (
                  <div
                    key={cIdx}
                    style={{
                      fontSize: 26,
                      fontWeight: isHl ? 900 : 700,
                      color: isHl ? "#38BDF8" : "#E4E4E7",
                      textAlign: cIdx === 0 ? "left" : "center",
                    }}
                  >
                    {cell}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {scene.callout && (
        <div
          style={{
            marginTop: 22,
            padding: "12px 30px",
            borderRadius: 14,
            border: "3px solid #EF4444",
            background: "rgba(239, 68, 68, 0.18)",
            color: "#FACC15",
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          {scene.callout}
        </div>
      )}

      <LongformCaption text={text} words={scene.words} styleConfig={styleConfig} />
      <CutFlashOverlay />
      <SceneAudio scene={scene} styleConfig={styleConfig} />
    </div>
  );
};

/** 4. 2-way or 3-way Split Comparison Screen */
export const SplitScene: React.FC<LongformSceneProps> = ({ scene, styleConfig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = styleConfig;
  const text = scene.narration || scene.japaneseText;

  const imgs =
    scene.imagePaths && scene.imagePaths.length > 0
      ? scene.imagePaths
      : scene.imagePath
        ? [scene.imagePath, scene.imagePath]
        : [];
  const count = Math.min(3, Math.max(2, imgs.length));
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        padding: "82px 72px 150px",
        display: "flex",
        flexDirection: "column",
        background: "#09090B",
      }}
    >
      {scene.title && (
        <h2
          style={{
            margin: "0 0 20px",
            fontSize: 44,
            fontWeight: 900,
            color: "#FFFFFF",
            textAlign: "center",
          }}
        >
          {scene.title}
        </h2>
      )}
      <div style={{ flex: 1, display: "flex", gap: 24 }}>
        {imgs.slice(0, count).map((src, i) => {
          const borderCol = i % 2 === 0 ? colors.accent : colors.secondary;
          const label = scene.splitLabels?.[i];
          return (
            <div
              key={i}
              style={{
                flex: 1,
                position: "relative",
                borderRadius: 22,
                overflow: "hidden",
                border: `4px solid ${borderCol}`,
                transform: `scale(${enter})`,
                boxShadow: "0 18px 44px rgba(0,0,0,0.75)",
              }}
            >
              <Img
                src={resolveSrc(src)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              {label && (
                <div
                  style={{
                    position: "absolute",
                    top: 20,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "rgba(9,9,11,0.9)",
                    color: "#FACC15",
                    border: `3px solid ${borderCol}`,
                    padding: "8px 26px",
                    borderRadius: 12,
                    fontSize: 30,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <LongformCaption text={text} words={scene.words} styleConfig={styleConfig} />
      <CutFlashOverlay />
      <SceneAudio scene={scene} styleConfig={styleConfig} />
    </div>
  );
};

/** 5. Standard 16:9 Wide Briefing Scene (hook / news / highlight / ending) */
export const StandardWideScene: React.FC<LongformSceneProps> = ({
  scene,
  styleConfig,
  index,
  headline,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { colors } = styleConfig;
  const text = scene.narration || scene.japaneseText;
  const resolvedImg = resolveSrc(scene.imagePath);

  const { scale, shakeX, shakeY } = usePunchMotion(frame, durationInFrames, index);
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 170 } });

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#09090B",
      }}
    >
      {resolvedImg && (
        <div
          style={{
            position: "absolute",
            inset: "-10%",
            width: "120%",
            height: "120%",
            filter: "blur(26px) brightness(0.32)",
            transform: "scale(1.12)",
          }}
        >
          <Img src={resolvedImg} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: "86px 80px 155px",
          display: "flex",
          gap: 52,
          alignItems: "center",
          zIndex: 35,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {/* Left: Crisp Photo Card */}
        {resolvedImg && (
          <div
            style={{
              flex: "0 0 54%",
              height: "100%",
              borderRadius: 26,
              overflow: "hidden",
              border: `5px solid ${index % 2 === 0 ? colors.accent : colors.secondary}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.85)",
              transform: `scale(${scale})`,
              backgroundColor: "#111118",
            }}
          >
            <Img src={resolvedImg} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}

        {/* Right: Headline / Key Point Panel */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            transform: `scale(${enter})`,
          }}
        >
          {scene.badge && (
            <span
              style={{
                alignSelf: "flex-start",
                background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
                color: "#FFFFFF",
                padding: "8px 24px",
                borderRadius: 999,
                fontSize: 24,
                fontWeight: 900,
                border: "2px solid #FFFFFF",
              }}
            >
              {scene.badge}
            </span>
          )}
          <h2
            style={{
              margin: 0,
              fontSize: scene.type === "hook" ? 56 : 50,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.25,
              textShadow: "0 5px 0 #000, 0 8px 24px rgba(0,0,0,0.9)",
            }}
          >
            {scene.type === "hook" ? headline : scene.title || headline}
          </h2>
          {scene.callout && (
            <div
              style={{
                alignSelf: "flex-start",
                padding: "14px 26px",
                borderRadius: 16,
                border: "4px solid #EF4444",
                background: "rgba(9, 9, 11, 0.9)",
                color: "#FACC15",
                fontSize: 38,
                fontWeight: 900,
              }}
            >
              {scene.callout}
            </div>
          )}
        </div>
      </div>

      <LongformCaption text={text} words={scene.words} styleConfig={styleConfig} />
      <CutFlashOverlay />
      <SceneAudio scene={scene} styleConfig={styleConfig} />
    </div>
  );
};
