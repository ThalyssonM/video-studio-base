import { AbsoluteFill } from "remotion";
import { THEME } from "../../config/theme";

type Props = {
  from?: string;
  to?: string;
};

/** Fundo em gradiente vertical, usado como base de todas as cenas. */
export const Background: React.FC<Props> = ({
  from = THEME.colors.backgroundAlt,
  to = THEME.colors.background,
}) => {
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)` }}
    />
  );
};
