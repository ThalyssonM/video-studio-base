import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HORROR_LAYOUT } from "../../../config/layout";
import { HORROR_THEME } from "../../../config/theme";
import { Creature } from "../three/Creature";
import { Person, POSES } from "../three/Person";
import { CameraRig, prog, smooth, Spot, type V3 } from "../three/primitives";
import { Bedroom } from "../three/sets/Bedroom";
import { Kitchen } from "../three/sets/Kitchen";
import { Police, POLICE } from "../three/sets/Police";
import {
  HomeScreen,
  LockScreen,
  Phone,
  SCREEN,
  StoreScreen,
  TouchDot,
  ViewerScreen,
} from "../ui/Phone";
import { BlurredScene, Scene3D } from "../ui/Scene3D";
import { line, rel, sfxAt } from "../timing";
import { buzz, handheld2D } from "./common";
import { HallwayScene, HookBedroomScene, LivingPhotoScene, SIT_IN_BED_PHONE } from "./photoScenes";

const P = HORROR_LAYOUT.phone;
const BG = HORROR_LAYOUT.blurredBackground;
const C = HORROR_THEME.colors;

/** Área da foto dentro do visualizador (ViewerScreen). */
const VIEW_W = SCREEN.width;
const VIEW_H = SCREEN.height - 320;

/** Ponto da tela (coordenadas da tela) → centro do celular que o traz ao meio do quadro. */
const centerOn = (sx: number, sy: number, scale: number) => ({
  cx: P.centerX - scale * (sx + P.bezel - P.width / 2),
  cy: 960 - scale * (sy + P.bezel - P.height / 2),
});

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* Fundos desfocados (ponto de vista do protagonista) ----------------- */

const BedroomPOV: React.FC<{ night?: number; phoneLight?: number }> = ({ night = 1, phoneLight = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <CameraRig pos={[0.12, 1.28, -1.5]} target={[0.35, 0.55, -0.55]} fov={60} />
      <Bedroom frame={frame} dayToNight={night}>
        {phoneLight > 0 ? (
          <pointLight position={[0.15, 0.95, -1.1]} color={C.phoneLight} intensity={1.2 * phoneLight} distance={2.5} decay={2} />
        ) : null}
      </Bedroom>
    </>
  );
};

const PoliceBG: React.FC<{ reverse?: boolean }> = ({ reverse = false }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {reverse ? (
        <CameraRig pos={[0.15, 1.55, -1.0]} target={[-0.1, 1.3, 1.2]} fov={55} />
      ) : (
        <CameraRig pos={[-0.15, 1.55, 0.9]} target={[0.2, 1.2, -1.4]} fov={55} />
      )}
      <Police frame={frame}>
        <Person variant="officerSeated" pose={{ ...POSES.sit, pos: POLICE.seatedOfficer }} />
        <Person
          variant="officerStanding"
          pose={{ ...POSES.stand, pos: POLICE.standingOfficer, yaw: -0.6, lArm: [-0.4, -0.9, -0.2], rArm: [-0.4, 0.9, 0.2], lElbow: 1.6, rElbow: 1.6 }}
        />
        {reverse ? (
          <Person pose={{ pos: [-0.1, 0, 0.55], yaw: Math.PI, spinePitch: 0.3, headPitch: 0.1, ...{ rArm: [-1.2, 0.1, 0] as V3, rElbow: 0.3 } }} />
        ) : null}
      </Police>
    </>
  );
};

const KitchenPOV: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <CameraRig pos={[-0.55, 1.22, 1.38]} target={[-0.55, 0.75, 0.6]} fov={62} />
      <Kitchen frame={frame} light="night" />
    </>
  );
};

const Blurred: React.FC<{ children: React.ReactNode; dim?: number }> = ({ children, dim = 0.7 }) => (
  <BlurredScene blur={BG.blurPx} width={BG.width} height={BG.height} dim={dim}>
    {children}
  </BlurredScene>
);

/* S01 — Abertura: notificação e a foto do quarto --------------------- */

export const HookPhoneShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps);
  const notifAt = rel(sfxAt("chime0"), t0);
  const openAt = notifAt + 9;
  const open = prog(frame, openAt, openAt + 6);
  const scale = mix(1.0, 1.16, frame / dur);
  return (
    <AbsoluteFill>
      <Blurred dim={0.6}>
        <BedroomPOV />
      </Blurred>
      <Phone
        cx={P.centerX + h.x + buzz(frame, rel(sfxAt("buzz0"), t0))}
        cy={P.centerY + 20 + h.y}
        scale={scale}
        rotX={6 - 4 * (frame / dur)}
        rotZ={h.r}
      >
        <div style={{ position: "absolute", inset: 0, opacity: 1 - open }}>
          <LockScreen time="23:58" notifications={[{ thumb: "bedroom", at: notifAt, time: "23:58" }]} />
        </div>
        {frame >= openAt ? (
          <div style={{ position: "absolute", inset: 0, opacity: open }}>
            <ViewerScreen time="23:58" stamp="03/12 23:58">
              <Scene3D width={VIEW_W} height={VIEW_H}>
                <HookBedroomScene t={0} />
              </Scene3D>
            </ViewerScreen>
          </div>
        ) : null}
        <TouchDot x={300} y={555} at={openAt - 4} hold={5} />
      </Phone>
    </AbsoluteFill>
  );
};

/* S03 — Loja: MalO, instalação e ícone na tela inicial --------------- */

export const AppStoreShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps);
  const nameAt = rel(line("n02b").start, t0);
  const tapAt = rel(sfxAt("tapStore"), t0);
  const doneAt = rel(sfxAt("installDone"), t0);
  const homeAt = doneAt + 6;
  // Enquadramento: leve aproximação → zoom no ícone/nome → recua para a instalação.
  const zoom = prog(frame, nameAt - 10, nameAt + 25) * (1 - prog(frame, tapAt - 22, tapAt - 4));
  const base = mix(1.0, 1.1, frame / dur);
  const scale = base + zoom * 0.55;
  const focus = centerOn(240, 300, scale);
  const cx = mix(P.centerX, focus.cx, zoom);
  const cy = mix(P.centerY, focus.cy, zoom);
  const home = prog(frame, homeAt, homeAt + 8);
  const pulse = frame > homeAt ? 0.5 + 0.5 * Math.sin((frame - homeAt) / 6) : 0;
  return (
    <AbsoluteFill>
      <Blurred dim={0.85}>
        <BedroomPOV night={0} phoneLight={0} />
      </Blurred>
      <Phone cx={cx + h.x} cy={cy + h.y} scale={scale} rotX={4} rotY={-3} rotZ={h.r}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - home }}>
          <StoreScreen time="14:02" tapAt={tapAt} installFrom={tapAt + 4} installTo={doneAt} />
          <TouchDot x={367} y={366} at={tapAt} hold={4} />
        </div>
        {frame >= homeAt ? (
          <div style={{ position: "absolute", inset: 0, opacity: home }}>
            <HomeScreen time="14:03" maloGlow={pulse * home} />
          </div>
        ) : null}
      </Phone>
    </AbsoluteFill>
  );
};

/* S06 — Notificações com fotos de lugares conhecidos ----------------- */

export const NotificationsShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps);
  const tapAt = rel(sfxAt("tapPhoto1"), t0);
  const zoom = prog(frame, tapAt + 2, dur);
  const scale = mix(1.0, 1.1, frame / dur) + zoom * 1.9;
  // A notificação mais antiga (rua) fica embaixo: y ≈ 470 + 2×168 + 75.
  const focus = centerOn(300, 881, scale);
  const b =
    buzz(frame, rel(sfxAt("buzz2"), t0)) + buzz(frame, rel(sfxAt("buzz3"), t0));
  return (
    <AbsoluteFill>
      <Blurred dim={0.6}>
        <BedroomPOV />
      </Blurred>
      <Phone
        cx={mix(P.centerX, focus.cx, zoom) + h.x + b}
        cy={mix(P.centerY, focus.cy, zoom) + h.y}
        scale={scale}
        rotX={5 * (1 - zoom)}
        rotZ={h.r * (1 - zoom)}
      >
        <LockScreen
          time="19:47"
          notifications={[
            { thumb: "street", at: rel(sfxAt("chime1"), t0), time: "18:31" },
            { thumb: "house", at: rel(sfxAt("chime2"), t0), time: "19:12" },
            { thumb: "hallway", at: rel(sfxAt("chime3"), t0), time: "19:40" },
          ]}
        />
        <TouchDot x={300} y={881} at={tapAt} hold={6} />
      </Phone>
    </AbsoluteFill>
  );
};

/* S11 — "Pensei que fosse montagem": pinça na foto ------------------- */

export const PinchShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps);
  const pinchAt = rel(sfxAt("pinch"), t0);
  const z = prog(frame, pinchAt, pinchAt + 16) - 0.55 * prog(frame, pinchAt + 30, pinchAt + 44);
  const spread = 60 + 110 * prog(frame, pinchAt, pinchAt + 16);
  return (
    <AbsoluteFill>
      <Blurred dim={0.55}>
        <BedroomPOV />
      </Blurred>
      <Phone cx={P.centerX + h.x} cy={P.centerY + h.y} scale={mix(1.05, 1.15, frame / dur)} rotX={4} rotZ={h.r}>
        <ViewerScreen time="21:15" stamp="03/12 19:40">
          <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + z * 0.7})`, transformOrigin: "62% 38%" }}>
            <Scene3D width={VIEW_W} height={VIEW_H}>
              <HallwayScene t={0.4} />
            </Scene3D>
          </div>
        </ViewerScreen>
        {frame >= pinchAt && frame < pinchAt + 22 ? (
          <>
            <TouchDot x={380 - spread / 2} y={480 + spread / 3} at={pinchAt} hold={16} />
            <TouchDot x={380 + spread / 2} y={480 - spread / 3} at={pinchAt} hold={16} />
          </>
        ) : null}
      </Phone>
    </AbsoluteFill>
  );
};

/* S12 — Apaga o app e desliga o celular ------------------------------ */

export const DeleteAndOffShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps);
  const delAt = rel(sfxAt("deleteApp"), t0);
  const offAt = rel(sfxAt("powerOff"), t0);
  const jiggle = prog(frame, 6, 10) * (1 - prog(frame, delAt + 8, delAt + 12));
  const badge = prog(frame, 9, 13) * (1 - prog(frame, delAt + 8, delAt + 12));
  const maloScale = 1 - prog(frame, delAt - 2, delAt + 5);
  const on = 1 - prog(frame, offAt, offAt + 9);
  // Ao desligar, o conteúdo encolhe levemente antes de sumir.
  const shrink = 1 - 0.04 * prog(frame, offAt, offAt + 9);
  return (
    <AbsoluteFill>
      <Blurred dim={0.25 + 0.4 * on}>
        <BedroomPOV phoneLight={on} />
      </Blurred>
      <Phone
        cx={P.centerX + h.x}
        cy={P.centerY + h.y}
        scale={mix(1.12, 1.2, frame / dur)}
        rotX={4}
        rotZ={h.r}
        glow={on}
        screenOn={on}
      >
        <div style={{ position: "absolute", inset: 0, transform: `scale(${shrink})` }}>
          <HomeScreen time="21:16" jiggle={jiggle} minusBadge={badge} maloScale={maloScale} />
        </div>
        <TouchDot x={376} y={382} at={0} hold={8} />
        <TouchDot x={326} y={332} at={delAt - 6} hold={4} />
      </Phone>
    </AbsoluteFill>
  );
};

/* S24/S25 — Delegacia: a foto mostrada; os policiais não veem nada --- */

export const PolicePhoneShot: React.FC<{ t0: number; dur: number; officersView: boolean }> = ({
  dur,
  officersView,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps, 1.6);
  const push = frame / dur;
  return (
    <AbsoluteFill>
      <Blurred dim={0.75}>
        <PoliceBG reverse={officersView} />
      </Blurred>
      <Phone
        cx={P.centerX + (officersView ? -30 : 30) + h.x}
        cy={P.centerY + 40 + h.y}
        scale={mix(0.98, 1.06, push)}
        rotX={officersView ? 3 : 7}
        rotY={officersView ? 6 : -6}
        rotZ={(officersView ? -2 : 2) + h.r}
      >
        <ViewerScreen time="20:41" stamp="05/12 19:40">
          <Scene3D width={VIEW_W} height={VIEW_H}>
            <LivingPhotoScene t={0.5} creature={!officersView} />
          </Scene3D>
        </ViewerScreen>
      </Phone>
    </AbsoluteFill>
  );
};

/* S38 — A tela fica preta… e há alguém refletido nela ---------------- */

/** Vista "do celular" para o rosto dele, espelhada no vidro escuro. */
const ReflectionScene: React.FC<{ creature: boolean }> = ({ creature }) => {
  const frame = useCurrentFrame();
  const phone: V3 = [-0.5, 0.82, 0.95];
  return (
    <>
      <CameraRig pos={phone} target={[-0.4, 1.5, 1.65]} fov={70} />
      <Kitchen frame={frame} light="night" pendant={0.3}>
        <Person
          pose={{
            ...POSES.sit,
            ...POSES.holdPhone,
            pelvisY: 0.5,
            lLeg: POSES.sit.lLeg,
            rLeg: POSES.sit.rLeg,
            lKnee: POSES.sit.lKnee,
            rKnee: POSES.sit.rKnee,
            pos: [-0.55, 0, 1.62],
            yaw: Math.PI,
            spinePitch: 0.18,
            headPitch: 0.55,
          }}
        />
        {creature ? (
          <>
            <Creature pose={{ pos: [-0.28, 0, 2.15], yaw: Math.PI - 0.1, frame, lean: 0.45, headPitch: 0.45, headYaw: -0.15, headTilt: 0.2 }} />
            <Spot p={[-0.6, 2.5, 0.6]} target={[-0.23, 2.0, 1.65]} color={C.moon} intensity={4} angle={0.3} penumbra={0.9} decay={2} distance={4} />
          </>
        ) : null}
      </Kitchen>
    </>
  );
};

export const BlackScreenShot: React.FC<{ t0: number; dur: number }> = ({ t0, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = handheld2D(frame, fps, 0.8);
  const offAt = rel(sfxAt("screenOff"), t0);
  const dimAt = offAt - 18;
  const lit = interpolate(frame, [dimAt, dimAt + 4, offAt, offAt + 3], [1, 0.35, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mirror = prog(frame, offAt, offAt + 24);
  // A figura só aparece no reflexo quando a frase final começa.
  const reveal = smooth(prog(frame, rel(line("n18").start, t0) - 2, rel(line("n18").end, t0) + 6));
  const scale = mix(1.0, 1.55, prog(frame, 0, dur));
  const focus = centerOn(SCREEN.width / 2, SCREEN.height * 0.42, scale);
  const k = prog(frame, 0, dur);
  return (
    <AbsoluteFill>
      <Blurred dim={0.45}>
        <KitchenPOV />
      </Blurred>
      <Phone
        cx={mix(P.centerX, focus.cx, k) + h.x}
        cy={mix(P.centerY, focus.cy, k) + h.y}
        scale={scale}
        rotX={3}
        rotZ={h.r}
        glow={lit}
      >
        <div style={{ position: "absolute", inset: 0, opacity: lit }}>
          <HomeScreen time="02:14" maloScale={0} />
        </div>
        {/* vidro apagado: reflexo espelhado, escuro e frio */}
        {mirror > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.55 * mirror,
              transform: "scaleX(-1)",
              filter: "grayscale(0.5) brightness(0.8) contrast(1.15)",
            }}
          >
            <Scene3D width={SCREEN.width} height={SCREEN.height}>
              <ReflectionScene creature={false} />
            </Scene3D>
            {reveal > 0 ? (
              <div style={{ position: "absolute", inset: 0, opacity: reveal }}>
                <Scene3D width={SCREEN.width} height={SCREEN.height}>
                  <ReflectionScene creature />
                </Scene3D>
              </div>
            ) : null}
          </div>
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 75%, rgba(255,255,255,0.03) 100%)",
            opacity: mirror,
          }}
        />
      </Phone>
    </AbsoluteFill>
  );
};

/** Para outros módulos que precisem da pose "sentado com o celular". */
export { SIT_IN_BED_PHONE };
