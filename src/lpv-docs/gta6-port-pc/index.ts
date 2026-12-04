import { registerRoot } from "remotion";
import { DocRoot } from "./Root";

// Ponto de entrada separado do vídeo completo (o estúdio principal usa src/index.ts).
registerRoot(DocRoot);
