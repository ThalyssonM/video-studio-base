import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import type { ChatMessage } from "../../types/script";
import { useEnterAt, useSecondsToFrames } from "./timed";

const C = THEME.colors;
const ROW_MAX = 190;

const ROLE_BADGE: Record<NonNullable<ChatMessage["role"]>, string | null> = {
  viewer: null,
  streamer: "STREAMER",
  official: "CONTA OFICIAL",
};

const Avatar: React.FC<{ name: string; role: ChatMessage["role"] }> = ({
  name,
  role,
}) => (
  <div
    style={{
      width: 52,
      height: 52,
      flexShrink: 0,
      borderRadius: THEME.radii.pill,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor:
        role === "official"
          ? C.orange
          : role === "streamer"
            ? C.robotBody
            : C.surfaceHeader,
      color: role === "viewer" ? C.surfaceTextMuted : C.text,
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.demoSmall,
      fontWeight: THEME.fontWeights.heavy,
    }}
  >
    {name.slice(0, 2).toUpperCase()}
  </div>
);

const Message: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const p = useEnterAt(msg.at, true);
  const role = msg.role ?? "viewer";
  const badge = ROLE_BADGE[role];
  const highlight = role !== "viewer";
  return (
    <div
      style={{
        // Cresce a partir de 0 para empurrar as mensagens antigas com suavidade.
        maxHeight: ROW_MAX * Math.min(1, p),
        opacity: Math.min(1, p),
        transform: `translateX(${(1 - p) * 30}px)`,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: THEME.spacing.sm,
          alignItems: "flex-start",
          padding: THEME.spacing.sm,
          marginTop: THEME.spacing.xs,
          borderRadius: THEME.radii.md,
          backgroundColor: highlight ? C.surfaceRaised : "transparent",
          borderLeft: `6px solid ${role === "official" ? C.orange : highlight ? C.robotBody : "transparent"}`,
          boxShadow: highlight ? THEME.shadows.soft : undefined,
        }}
      >
        <Avatar name={msg.author} role={role} />
        <div style={{ fontFamily: THEME.fonts.body, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: THEME.spacing.xs,
              fontSize: THEME.fontSizes.demoSmall,
              fontWeight: THEME.fontWeights.heavy,
              color: role === "official" ? C.orange : C.surfaceTextMuted,
            }}
          >
            {msg.author}
            {badge ? (
              <span
                style={{
                  padding: "2px 8px",
                  borderRadius: THEME.radii.sm,
                  backgroundColor: role === "official" ? C.orange : C.robotBody,
                  color: C.text,
                  letterSpacing: 1,
                }}
              >
                {badge}
              </span>
            ) : null}
          </div>
          <div
            style={{
              fontSize: highlight
                ? THEME.fontSizes.windowBody
                : THEME.fontSizes.demoLabel,
              fontWeight: THEME.fontWeights.bold,
              color: C.surfaceText,
              lineHeight: THEME.lineHeights.normal,
            }}
          >
            {msg.text}
          </div>
        </div>
      </div>
    </div>
  );
};

const Typing: React.FC<{ author: string; at: number }> = ({ author, at }) => {
  const frame = useCurrentFrame();
  const p = useEnterAt(at, true);
  return (
    <div
      style={{
        maxHeight: 80 * Math.min(1, p),
        opacity: Math.min(1, p),
        overflow: "hidden",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        gap: THEME.spacing.sm,
        marginTop: THEME.spacing.sm,
        fontFamily: THEME.fonts.body,
        fontSize: THEME.fontSizes.demoSmall,
        fontWeight: THEME.fontWeights.bold,
        color: C.orange,
      }}
    >
      <div style={{ display: "flex", gap: 6 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: THEME.radii.pill,
              backgroundColor: C.orange,
              transform: `translateY(${Math.sin(frame * 0.4 - i) * 5}px)`,
            }}
          />
        ))}
      </div>
      {author} está digitando…
    </div>
  );
};

/** Chat da live: mensagens entram de baixo; conta oficial em destaque. */
export const ChatFeed: React.FC<{
  messages: ChatMessage[];
  typing?: { author: string; at: number };
}> = ({ messages, typing }) => {
  const frame = useCurrentFrame();
  const toFrames = useSecondsToFrames();
  // O indicador some quando a mensagem do mesmo autor chega.
  const typingEnd = typing
    ? messages.find((m) => m.author === typing.author && m.at > typing.at)?.at
    : undefined;
  const showTyping =
    typing && (typingEnd === undefined || frame < toFrames(typingEnd));
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        overflow: "hidden",
      }}
    >
      {messages
        .filter((m) => frame >= toFrames(m.at))
        .map((m, i) => (
          <Message key={i} msg={m} />
        ))}
      {showTyping && frame >= toFrames(typing.at) ? (
        <Typing author={typing.author} at={typing.at} />
      ) : null}
    </div>
  );
};
