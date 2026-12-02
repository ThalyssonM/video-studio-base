/** Materiais compartilhados (uma instância por tipo, reutilizada em todas as cenas). */
import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import { LPV } from "../../config/lpvTheme";

const facet = (roughness: number, metalness = 0) =>
  new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness,
    metalness,
  });

export const MAT = {
  /** Concreto, paredes, piso, estátua. */
  concrete: facet(0.94),
  /** Metal pintado/escovado (portas, luminárias, mesas). */
  metal: facet(0.55, 0.35),
  /** Tecidos e pele. */
  cloth: facet(0.9),
  skin: facet(0.62),
  /** Objetos lisos (plástico, armas). */
  plastic: facet(0.45, 0.1),
  /** Superfícies molhadas (lágrimas, olhos). */
  wet: new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.12,
    metalness: 0,
  }),
  tear: new MeshStandardMaterial({
    color: LPV.people.tear,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.55,
    flatShading: true,
  }),
  glass: new MeshStandardMaterial({
    color: LPV.palette.glass,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: DoubleSide,
  }),
  /** Fantasma do 173 em movimento (rastro). */
  ghost: new MeshBasicMaterial({
    vertexColors: true,
    color: "#5a5c58",
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  }),
  /** Brilho aditivo (halos de lâmpadas). */
  halo: new MeshBasicMaterial({
    color: LPV.palette.fluorescent,
    transparent: true,
    opacity: 0.25,
    blending: AdditiveBlending,
    depthWrite: false,
  }),
} as const;
