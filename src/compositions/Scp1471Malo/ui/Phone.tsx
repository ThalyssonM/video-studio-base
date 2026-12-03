import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR_THEME } from "../../../config/theme";
import { HORROR_LAYOUT } from "../../../config/layout";

/**
 * Celular em HTML/SVG para os planos fechados. Interface diegética:
 * apenas ícones, formas, o nome do app (MalO) e algarismos — nenhuma
 * frase da narração aparece na tela.
 */

const T = HORROR_THEME;
const UI = T.colors;
const P = HORROR_LAYOUT.phone;

export const SCREEN = {
  width: P.width - P.bezel * 2,
  height: P.height - P.bezel * 2,
  radius: P.radius - P.bezel,
};

/* ------------------------------------------------------------------ */
/* Ícones                                                               */
/* ------------------------------------------------------------------ */

export const MaloIcon: React.FC<{ size: number; glow?: number }> = ({ size, glow = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{
      display: "block",
      filter: glow > 0 ? `drop-shadow(0 0 ${18 * glow}px rgba(200,40,30,${0.55 * glow}))` : undefined,
    }}
  >
    <rect x="0" y="0" width="100" height="100" rx="24" fill={UI.maloIconBg} />
    <rect x="1.5" y="1.5" width="97" height="97" rx="23" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
    <circle cx="50" cy="50" r="27" fill="none" stroke={UI.maloLens} strokeWidth="8" />
    <circle cx="50" cy="50" r="14" fill="#15171b" />
    <circle cx="56" cy="47" r="8" fill={UI.maloPupil} />
  </svg>
);

const GLYPHS = [
  <circle key="a" cx="50" cy="50" r="18" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="7" />,
  <rect key="b" x="32" y="32" width="36" height="36" rx="6" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="7" />,
  <path key="c" d="M30 64 L50 32 L70 64 Z" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="7" strokeLinejoin="round" />,
  <path key="d" d="M28 56 Q39 36 50 56 T72 56" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="7" strokeLinecap="round" />,
  <g key="e" fill="rgba(255,255,255,0.55)">
    <rect x="30" y="30" width="16" height="16" rx="3" />
    <rect x="54" y="30" width="16" height="16" rx="3" />
    <rect x="30" y="54" width="16" height="16" rx="3" />
    <rect x="54" y="54" width="16" height="16" rx="3" />
  </g>,
  <path key="f" d="M30 40 h40 M30 52 h40 M30 64 h26" stroke="rgba(255,255,255,0.55)" strokeWidth="7" strokeLinecap="round" />,
  <path key="g" d="M50 28 v28 M38 46 l12 12 l12 -12 M32 70 h36" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />,
  <circle key="h" cx="50" cy="50" r="9" fill="rgba(255,255,255,0.55)" />,
];

export const AppIcon: React.FC<{ size: number; index: number }> = ({ size, index }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
    <defs>
      <linearGradient id={`ig${index}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={UI.iconPalette[index % UI.iconPalette.length]} />
        <stop offset="1" stopColor="#14161b" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="100" height="100" rx="24" fill={`url(#ig${index})`} />
    {GLYPHS[(index * 3) % GLYPHS.length]}
  </svg>
);

/* ------------------------------------------------------------------ */
/* Miniaturas (fotos recebidas) em SVG                                  */
/* ------------------------------------------------------------------ */

export type ThumbKind = "bedroom" | "street" | "house" | "hallway" | "kitchen" | "living";

export const Thumb: React.FC<{ kind: ThumbKind; size: number }> = ({ kind, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", borderRadius: 14, filter: "blur(0.6px)" }}>
    <rect width="100" height="100" fill="#0b0f17" />
    {kind === "street" ? (
      <>
        <path d="M0 100 L42 40 L58 40 L100 100 Z" fill="#191c22" />
        <circle cx="70" cy="30" r="10" fill="rgba(169,191,216,0.35)" />
        <circle cx="70" cy="30" r="3" fill="#cfd9e6" />
        <circle cx="38" cy="38" r="2" fill="#cfd9e6" />
        <rect x="57" y="41" width="1.6" height="7" fill="#000" />
      </>
    ) : null}
    {kind === "house" ? (
      <>
        <rect x="20" y="40" width="60" height="60" fill="#22262d" />
        <rect x="44" y="60" width="14" height="40" fill="#b48b5a" opacity="0.7" />
        <rect x="49" y="70" width="5" height="30" fill="#0d0e10" />
        <circle cx="60" cy="56" r="4" fill="rgba(169,191,216,0.6)" />
      </>
    ) : null}
    {kind === "hallway" ? (
      <>
        <path d="M0 0 L40 38 L40 70 L0 100 Z" fill="#17150f" />
        <path d="M100 0 L60 38 L60 70 L100 100 Z" fill="#1b1914" />
        <rect x="40" y="38" width="20" height="32" fill="#3b4459" opacity="0.6" />
        <rect x="46" y="48" width="4" height="22" fill="#000" />
      </>
    ) : null}
    {kind === "bedroom" ? (
      <>
        <rect x="10" y="55" width="80" height="30" fill="#232a38" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={15 + i * 18} y="58" width="9" height="24" fill="rgba(126,149,194,0.35)" />
        ))}
        <circle cx="45" cy="50" r="5" fill="#a9846c" opacity="0.8" />
      </>
    ) : null}
    {kind === "kitchen" ? (
      <>
        <rect x="0" y="55" width="100" height="45" fill="#1d2124" />
        <rect x="55" y="20" width="30" height="25" fill="rgba(154,168,188,0.5)" />
        <rect x="12" y="25" width="12" height="40" fill="#050608" />
      </>
    ) : null}
    {kind === "living" ? (
      <>
        <rect x="30" y="30" width="40" height="22" fill="rgba(111,147,204,0.6)" />
        <rect x="10" y="62" width="80" height="26" fill="#232a38" />
      </>
    ) : null}
  </svg>
);

/* ------------------------------------------------------------------ */
/* Moldura do celular                                                   */
/* ------------------------------------------------------------------ */

export const StatusBar: React.FC<{ time: string }> = ({ time }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: P.statusBar,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 44px",
      fontFamily: T.fonts.ui,
      fontWeight: 600,
      fontSize: T.fontSizes.statusBar,
      color: UI.uiText,
      zIndex: 5,
    }}
  >
    <span>{time}</span>
    <svg width="118" height="26" viewBox="0 0 118 26">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 9} y={18 - i * 5} width="6" height={8 + i * 5} rx="1.5" fill={UI.uiText} opacity={i < 3 ? 1 : 0.35} />
      ))}
      <path d="M48 12 a14 14 0 0 1 20 0 M52 16 a8 8 0 0 1 12 0" stroke={UI.uiText} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="20" r="2.5" fill={UI.uiText} />
      <rect x="78" y="5" width="34" height="17" rx="5" fill="none" stroke={UI.uiText} strokeWidth="2.2" opacity="0.8" />
      <rect x="81" y="8" width="17" height="11" rx="2.5" fill={UI.uiText} />
      <rect x="113.5" y="10" width="3" height="7" rx="1" fill={UI.uiText} opacity="0.8" />
    </svg>
  </div>
);

export const Phone: React.FC<{
  cx?: number;
  cy?: number;
  scale?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  /** Luz da tela espalhada no ambiente (0..1). */
  glow?: number;
  /** Brilho do conteúdo da tela (0 = apagada). */
  screenOn?: number;
  children?: React.ReactNode;
}> = ({
  cx = P.centerX,
  cy = P.centerY,
  scale = 1,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  glow = 1,
  screenOn = 1,
  children,
}) => (
  <>
    {/* luz da tela no ambiente */}
    <div
      style={{
        position: "absolute",
        left: cx - 900,
        top: cy - 1100,
        width: 1800,
        height: 2200,
        background: `radial-gradient(ellipse 45% 40% at 50% 50%, rgba(150,180,240,${0.22 * glow * screenOn}) 0%, rgba(0,0,0,0) 70%)`,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: cx - P.width / 2,
        top: cy - P.height / 2,
        width: P.width,
        height: P.height,
        transform: `perspective(2400px) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      {/* corpo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: P.radius,
          background: `linear-gradient(135deg, ${UI.phoneEdge} 0%, ${UI.phoneBody} 35%, #050608 100%)`,
          boxShadow: `0 40px 90px rgba(0,0,0,0.75), 0 0 ${60 * glow * screenOn}px rgba(140,170,230,${0.18 * glow * screenOn}), inset 0 0 0 2px rgba(255,255,255,0.06)`,
        }}
      />
      {/* botões laterais */}
      <div style={{ position: "absolute", right: -5, top: 300, width: 6, height: 130, borderRadius: 3, background: UI.phoneEdge }} />
      <div style={{ position: "absolute", left: -5, top: 260, width: 6, height: 80, borderRadius: 3, background: UI.phoneEdge }} />
      <div style={{ position: "absolute", left: -5, top: 360, width: 6, height: 80, borderRadius: 3, background: UI.phoneEdge }} />
      {/* tela */}
      <div
        style={{
          position: "absolute",
          left: P.bezel,
          top: P.bezel,
          width: SCREEN.width,
          height: SCREEN.height,
          borderRadius: SCREEN.radius,
          overflow: "hidden",
          background: UI.screenBg,
        }}
      >
        <div style={{ position: "absolute", inset: 0, opacity: screenOn }}>{children}</div>
        {/* câmera frontal */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: SCREEN.width / 2 - 70,
            width: 140,
            height: 40,
            borderRadius: 20,
            background: "#000",
            zIndex: 10,
          }}
        />
        {/* reflexo do vidro */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.0) 38%, rgba(255,255,255,0.0) 70%, rgba(255,255,255,0.04) 100%)",
            zIndex: 11,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  </>
);

/* ------------------------------------------------------------------ */
/* Telas                                                                */
/* ------------------------------------------------------------------ */

const Wallpaper: React.FC<{ dim?: number }> = ({ dim = 1 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse 120% 70% at 30% 20%, rgba(52,66,96,${0.9 * dim}) 0%, rgba(14,18,28,1) 55%, #05070a 100%)`,
    }}
  />
);

/** Barras cinzas no lugar de texto (ilegível de propósito). */
const Bars: React.FC<{ widths: number[]; h?: number; gap?: number; color?: string }> = ({
  widths,
  h = 16,
  gap = 14,
  color = UI.uiBar,
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap }}>
    {widths.map((w, i) => (
      <div key={i} style={{ width: w, height: h, borderRadius: h / 2, background: color }} />
    ))}
  </div>
);

export type NotificationItem = { thumb: ThumbKind; at: number; time: string };

const Notification: React.FC<{ item: NotificationItem }> = ({ item }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 22,
      padding: "22px 24px",
      borderRadius: 34,
      background: UI.uiCard,
      backdropFilter: "blur(10px)",
      width: SCREEN.width - 48,
      boxSizing: "border-box",
    }}
  >
    <MaloIcon size={70} />
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: T.fonts.ui, fontWeight: 700, fontSize: T.fontSizes.notificationTitle, color: UI.uiText }}>
          MalO
        </span>
        <span style={{ fontFamily: T.fonts.ui, fontSize: 24, color: UI.uiTextMuted }}>{item.time}</span>
      </div>
      <Bars widths={[220, 150]} h={13} gap={11} />
    </div>
    <Thumb kind={item.thumb} size={104} />
  </div>
);

/** Tela de bloqueio: relógio grande e notificações que chegam empilhando. */
export const LockScreen: React.FC<{
  time: string;
  notifications: NotificationItem[];
  dim?: number;
}> = ({ time, notifications, dim = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const visible = notifications.filter((n) => frame >= n.at);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Wallpaper dim={dim} />
      <StatusBar time={time} />
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
          fontFamily: T.fonts.ui,
          fontWeight: 300,
          fontSize: T.fontSizes.lockClock,
          color: UI.uiText,
          opacity: 0.92,
          letterSpacing: -2,
        }}
      >
        {time}
      </div>
      <div style={{ position: "absolute", top: 470, left: 24, display: "flex", flexDirection: "column", gap: 18 }}>
        {[...visible].reverse().map((n) => {
          const s = spring({ frame: frame - n.at, fps, config: { damping: 18, mass: 0.7 } });
          return (
            <div
              key={`${n.thumb}-${n.at}`}
              style={{
                transform: `translateY(${(1 - s) * -60}px) scale(${0.94 + 0.06 * s})`,
                opacity: s,
              }}
            >
              <Notification item={n} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Página da loja: ícone, nome, nota baixa, botão de baixar → anel de progresso. */
export const StoreScreen: React.FC<{ time: string; tapAt?: number; installFrom?: number; installTo?: number }> = ({
  time,
  tapAt = 1e9,
  installFrom = 1e9,
  installTo = 1e9,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [installFrom, installTo], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const installing = frame >= installFrom && frame < installTo;
  const done = frame >= installTo;
  const press = frame >= tapAt && frame < tapAt + 6 ? 0.93 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0b0d11" }}>
      <StatusBar time={time} />
      <svg width="40" height="40" viewBox="0 0 40 40" style={{ position: "absolute", top: 100, left: 36 }}>
        <path d="M26 6 L12 20 L26 34" stroke={UI.uiText} strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", top: 180, left: 48, display: "flex", gap: 34, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <MaloIcon size={210} glow={done ? 0.6 : 0} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontFamily: T.fonts.ui, fontWeight: 800, fontSize: T.fontSizes.storeTitle, color: UI.uiText, letterSpacing: -1 }}>
            MalO
          </span>
          <Bars widths={[190, 120]} h={15} />
          {/* botão: baixar → anel → abrir */}
          <div style={{ height: 70, display: "flex", alignItems: "center", transform: `scale(${press})`, transformOrigin: "left center" }}>
            {installing ? (
              <svg width="70" height="70" viewBox="0 0 70 70">
                <circle cx="35" cy="35" r="28" stroke={UI.uiBar} strokeWidth="6" fill="none" />
                <circle
                  cx="35"
                  cy="35"
                  r="28"
                  stroke={UI.uiProgress}
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${progress * 176} 176`}
                  transform="rotate(-90 35 35)"
                  strokeLinecap="round"
                />
                <rect x="28" y="28" width="14" height="14" rx="2" fill={UI.uiProgress} />
              </svg>
            ) : (
              <div
                style={{
                  width: 150,
                  height: 64,
                  borderRadius: 32,
                  background: done ? "#2a2f3a" : "#e8e3d6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="34" height="34" viewBox="0 0 34 34">
                  {done ? (
                    <path d="M12 8 L24 17 L12 26 Z" fill={UI.uiText} />
                  ) : (
                    <path d="M17 5 v16 M10 15 l7 7 l7 -7 M7 28 h20" stroke="#111" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* nota: uma estrela */}
      <div style={{ position: "absolute", top: 450, left: 48, display: "flex", gap: 10 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} width="40" height="40" viewBox="0 0 24 24">
            <path
              d="M12 2 l2.9 6.6 7.1.6 -5.4 4.7 1.6 7 -6.2-3.8 -6.2 3.8 1.6-7 -5.4-4.7 7.1-.6z"
              fill={i === 0 ? "#bdb6a6" : "none"}
              stroke="#6b6f78"
              strokeWidth="1.2"
            />
          </svg>
        ))}
      </div>
      <div style={{ position: "absolute", top: 530, left: 48 }}>
        <Bars widths={[500, 470, 320]} h={14} gap={16} />
      </div>
      {/* "capturas de tela" escuras */}
      <div style={{ position: "absolute", top: 680, left: 48, display: "flex", gap: 22 }}>
        {(["hallway", "street", "bedroom"] as ThumbKind[]).map((k) => (
          <div key={k} style={{ width: 240, height: 470, borderRadius: 28, overflow: "hidden", background: "#0b0f17", opacity: 0.85 }}>
            <Thumb kind={k} size={470} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** Tela inicial: grade de ícones sem rótulos; o MalO fica na posição 6. */
export const HomeScreen: React.FC<{
  time: string;
  maloScale?: number;
  maloGlow?: number;
  jiggle?: number;
  minusBadge?: number;
}> = ({ time, maloScale = 1, maloGlow = 0, jiggle = 0, minusBadge = 0 }) => {
  const frame = useCurrentFrame();
  const size = 116;
  const cols = 4;
  const gapX = (SCREEN.width - cols * size) / (cols + 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Wallpaper />
      <StatusBar time={time} />
      {Array.from({ length: 20 }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = gapX + col * (size + gapX);
        const y = 150 + row * (size + 58);
        const wob = jiggle * Math.sin(frame * 1.7 + i * 1.3) * 2.2;
        const isMalo = i === 6;
        if (isMalo && maloScale <= 0.001) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `rotate(${wob}deg) scale(${isMalo ? maloScale : 1})`,
            }}
          >
            {isMalo ? <MaloIcon size={size} glow={maloGlow} /> : <AppIcon size={size} index={i} />}
            {minusBadge > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: -12,
                  top: -12,
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  background: isMalo ? UI.uiDanger : "rgba(120,124,132,0.9)",
                  opacity: minusBadge,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ width: 18, height: 4, borderRadius: 2, background: "#fff" }} />
              </div>
            ) : null}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 26,
          right: 26,
          bottom: 30,
          height: 160,
          borderRadius: 50,
          background: "rgba(255,255,255,0.08)",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
        }}
      >
        {[20, 21, 22, 23].map((i) => (
          <AppIcon key={i} size={108} index={i} />
        ))}
      </div>
    </div>
  );
};

/** Visualizador de foto do MalO (conteúdo = foto 3D). */
export const ViewerScreen: React.FC<{ time: string; stamp: string; children: React.ReactNode }> = ({
  time,
  stamp,
  children,
}) => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, bottom: 170, overflow: "hidden" }}>
      {children}
    </div>
    <StatusBar time={time} />
    <div style={{ position: "absolute", top: 88, left: 30, right: 30, display: "flex", alignItems: "center", gap: 18 }}>
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M26 6 L12 20 L26 34" stroke={UI.uiText} strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      <MaloIcon size={44} />
      <span style={{ fontFamily: T.fonts.mono, fontSize: 26, color: UI.uiTextMuted, letterSpacing: 1 }}>{stamp}</span>
    </div>
    <div style={{ position: "absolute", bottom: 55, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
      {["M8 18 L20 6 L32 18 M20 6 V30", "M20 32 L6 18 A8 8 0 0 1 20 9 A8 8 0 0 1 34 18 Z", "M8 10 H32 M14 10 V32 H26 V10 M16 6 H24"].map((d) => (
        <svg key={d} width="44" height="44" viewBox="0 0 40 40">
          <path d={d} stroke={UI.uiTextMuted} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  </div>
);

/** Toque na tela (círculo que se expande). Coordenadas da tela. */
export const TouchDot: React.FC<{ x: number; y: number; at: number; hold?: number }> = ({ x, y, at, hold = 8 }) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > hold + 10) return null;
  const o = d < hold ? 0.45 : 0.45 * (1 - (d - hold) / 10);
  const r = 42 + Math.min(d, hold) * 1.2;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        background: `rgba(255,255,255,${o * 0.5})`,
        border: `3px solid rgba(255,255,255,${o})`,
        zIndex: 20,
      }}
    />
  );
};
