import { MOCK_APP } from "../config/theme";

/**
 * GRAVAÇÃO DE EXEMPLO para a prévia de layout: um app de chat genérico
 * desenhado em 1920×1080, no lugar de uma captura real. Não representa
 * nenhum produto. Vídeos reais usam gravações reais da ferramenta.
 */

export const MOCK_SIZE = { width: 1920, height: 1080 };

/** Regiões da "gravação", em px da captura (para destaques e câmera). */
export const MOCK_REGIONS = {
  input: { x: 660, y: 880, width: 900, height: 120 },
  send: { x: 1462, y: 900, width: 80, height: 80 },
  response: { x: 660, y: 300, width: 900, height: 520 },
};

export const MOCK_PROMPT = "Organize minhas tarefas da semana em uma lista";

export const MOCK_ITEMS = [
  "Segunda: revisar o relatório",
  "Terça: reunião com a equipe",
  "Quarta: gravar o tutorial",
  "Quinta: editar o vídeo",
  "Sexta: publicar e responder",
];

const M = MOCK_APP;

const Bar: React.FC<{ width: number }> = ({ width }) => (
  <div
    style={{
      width,
      height: 14,
      borderRadius: 7,
      backgroundColor: M.border,
    }}
  />
);

type Props = {
  /** Fração do prompt digitada (0..1). */
  typed: number;
  /** Mensagem enviada. */
  sent: boolean;
  /** Itens da resposta já exibidos (0..MOCK_ITEMS.length, fracionário). */
  responseItems: number;
};

export const MockRecording: React.FC<Props> = ({
  typed,
  sent,
  responseItems,
}) => {
  const chars = Math.round(MOCK_PROMPT.length * typed);
  const { input, send, response } = MOCK_REGIONS;
  return (
    <div
      style={{
        width: MOCK_SIZE.width,
        height: MOCK_SIZE.height,
        position: "relative",
        backgroundColor: M.background,
        fontFamily: M.fonts.body,
        color: M.text,
        overflow: "hidden",
      }}
    >
      {/* Barra lateral */}
      <div
        style={{
          position: "absolute",
          inset: "0 auto 0 0",
          width: 320,
          backgroundColor: M.sidebar,
          borderRight: `2px solid ${M.border}`,
          padding: 32,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div
          style={{
            height: 64,
            borderRadius: 14,
            border: `2px solid ${M.border}`,
            backgroundColor: M.background,
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            fontSize: M.fontSize.body,
            fontWeight: 600,
          }}
        >
          + Novo chat
        </div>
        {[200, 170, 220, 150, 190, 160].map((w, i) => (
          <Bar key={i} width={w} />
        ))}
      </div>

      {/* Título */}
      <div
        style={{
          position: "absolute",
          left: 380,
          top: 40,
          fontSize: M.fontSize.title,
          fontWeight: 700,
        }}
      >
        Assistente de IA
      </div>

      {/* Mensagem do usuário */}
      {sent ? (
        <div
          style={{
            position: "absolute",
            right: 1920 - (response.x + response.width),
            top: 170,
            maxWidth: 620,
            padding: "20px 28px",
            borderRadius: 22,
            backgroundColor: M.bubble,
            fontSize: M.fontSize.body,
          }}
        >
          {MOCK_PROMPT}
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: response.x,
            top: 420,
            width: response.width,
            textAlign: "center",
            fontSize: 44,
            fontWeight: 700,
            color: M.textMuted,
          }}
        >
          Como posso ajudar hoje?
        </div>
      )}

      {/* Resposta */}
      {responseItems > 0 ? (
        <div
          style={{
            position: "absolute",
            left: response.x,
            top: response.y,
            width: response.width,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          <div style={{ fontSize: M.fontSize.title, fontWeight: 700 }}>
            Sua semana organizada:
          </div>
          {MOCK_ITEMS.map((item, i) => {
            const v = Math.min(1, Math.max(0, responseItems - i));
            if (v <= 0) return null;
            return (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  fontSize: M.fontSize.body + 4,
                  opacity: v,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    border: `3px solid ${M.check}`,
                    color: M.check,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 22,
                  }}
                >
                  ✓
                </div>
                {item}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Caixa de mensagem */}
      <div
        style={{
          position: "absolute",
          left: input.x,
          top: input.y,
          width: input.width,
          height: input.height,
          borderRadius: 24,
          border: `2px solid ${M.border}`,
          backgroundColor: M.background,
          boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          padding: "0 130px 0 32px",
          fontSize: M.fontSize.body,
          color: chars > 0 && !sent ? M.text : M.textMuted,
        }}
      >
        {chars > 0 && !sent
          ? MOCK_PROMPT.slice(0, chars)
          : "Escreva uma mensagem…"}
      </div>
      <div
        style={{
          position: "absolute",
          left: send.x,
          top: send.y,
          width: send.width,
          height: send.height,
          borderRadius: 40,
          backgroundColor: M.accent,
          color: M.background,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 40,
          fontWeight: 800,
        }}
      >
        ↑
      </div>
    </div>
  );
};
