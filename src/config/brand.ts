/**
 * Identidade do canal LPV (ver STYLE_GUIDE.md).
 * O mascote oficial é o personagem cúbico laranja, arredondado e sem nenhum
 * acessório na cabeça (o capelo e a borla da arte antiga foram removidos);
 * o robô grafite antigo não é mais usado como apresentador.
 */
export const BRAND = {
  channel: "LPV",
  /**
   * Retrato estático do mascote, fundo transparente (relativo a public/):
   * ícone das janelas e avatar. Gerado pelo próprio rig (composição
   * `MascotAvatar`), na aparência atual, sem acessório na cabeça.
   */
  mascot: {
    src: "mascote/lpv-mascote.png",
    /** Proporção largura/altura da caixa do apresentador no layout. */
    aspect: 662 / 728,
  },
  /**
   * Rig animado do mascote (src/components/presenter/mascot).
   * Medidas em "unidades" do modelo: a face frontal do cubo tem 100 de largura.
   * Proporções tiradas da arte original do personagem.
   */
  rig: {
    body: { width: 100, height: 106, depth: 96, radius: 16 },
    leg: { width: 26, height: 22, gap: 14, footWidth: 30, footHeight: 12 },
    /** Braços curtos e grossos, presos na lateral do cubo (como na arte original). */
    arm: {
      upper: 21,
      fore: 16,
      thickness: 23,
      hand: 15,
      /** Altura do ombro (pivô) a partir da base do cubo: abaixo dos olhos. */
      shoulderY: 56,
      /** Recuo do pivô a partir da aresta frontal: 48 = meio da face lateral. */
      shoulderInset: 48,
      /** Lado oculto: pivô junto à aresta frontal (braço aparece ao lado do corpo). */
      hiddenInset: 10,
    },
    face: { eyeX: 19, eyeY: 42, mouthY: 66 },
    /**
     * Câmera um pouco acima (vê o topo arredondado da cabeça).
     * `pitchRange` limita a inclinação da cabeça para o rosto ficar sempre
     * legível; `yawRange` evita giros que deformam o cubo.
     */
    camera: {
      pitch: 9,
      baseYaw: -9,
      focal: 620,
      pitchRange: [-7, 8] as const,
      yawRange: [-14, 14] as const,
      rollRange: [-6, 6] as const,
    },
    /** Altura de enquadramento (pés ao topo da cabeça, com folga), em unidades. */
    totalHeight: 172,
  },
} as const;
