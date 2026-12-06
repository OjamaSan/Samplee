// src/components/StageIllustration.js
//
// Objet dessiné au fond des cartes de stage (à la place du vinyle) :
//  - décennies : l'appareil d'écoute typique de l'époque
//    (ghetto blaster, iPod, smartphone, écouteurs sans fil)
//  - genres : un instrument / une machine typique du genre
//    (piano, basse, boîte à rythmes, micro, synthé, sampler, bongos)
// Dessins en SVG, aux couleurs du stage (palette), dans un carré 240×240 :
// objets dans les teintes sombres (900/700), détails dans les claires (300/100).

import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

const SIZE = 240;

/** Petite étoile à 4 branches (paillettes du micro pop). */
function sparkle(cx, cy, r) {
  const k = r * 0.28;
  return `M${cx} ${cy - r} L${cx + k} ${cy - k} L${cx + r} ${cy} L${cx + k} ${cy + k} L${cx} ${cy + r} L${cx - k} ${cy + k} L${cx - r} ${cy} L${cx - k} ${cy - k} Z`;
}

// ---------- Décennies ----------

function Boombox({ c }) {
  const speaker = (cx) => (
    <G key={cx}>
      <Circle cx={cx} cy={138} r={38} fill={c[700]} />
      <Circle cx={cx} cy={138} r={27} fill={c[900]} />
      <Circle cx={cx} cy={138} r={11} fill={c[300]} />
    </G>
  );
  return (
    <G transform="rotate(-6 120 120)">
      {/* Antenne et poignée */}
      <Line x1={196} y1={64} x2={228} y2={14} stroke={c[900]} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={228} cy={14} r={5} fill={c[900]} />
      <Rect x={62} y={36} width={116} height={44} rx={14} fill="none" stroke={c[900]} strokeWidth={10} />
      {/* Corps */}
      <Rect x={8} y={62} width={224} height={134} rx={18} fill={c[900]} />
      <Rect x={22} y={72} width={196} height={20} rx={6} fill={c[700]} />
      <Rect x={30} y={77} width={86} height={10} rx={3} fill={c[300]} />
      {[0, 1, 2, 3].map((i) => (
        <Rect key={i} x={136 + i * 20} y={76} width={14} height={12} rx={2} fill={c[100]} />
      ))}
      {speaker(56)}
      {speaker(184)}
      {/* Cassette */}
      <Rect x={98} y={118} width={44} height={36} rx={4} fill={c[100]} />
      <Rect x={104} y={124} width={32} height={14} rx={2} fill={c[300]} />
      <Circle cx={112} cy={131} r={5} fill={c[700]} />
      <Circle cx={128} cy={131} r={5} fill={c[700]} />
      <Rect x={104} y={162} width={32} height={8} rx={3} fill={c[700]} />
      {/* Pieds */}
      <Rect x={30} y={192} width={30} height={10} rx={4} fill={c[900]} />
      <Rect x={180} y={192} width={30} height={10} rx={4} fill={c[900]} />
    </G>
  );
}

function Ipod({ c }) {
  return (
    <G transform="rotate(10 120 120)">
      {/* Câble des écouteurs */}
      <Path d="M125 222 C125 238 150 236 160 250" fill="none" stroke={c[900]} strokeWidth={4} />
      {/* Boîtier */}
      <Rect x={58} y={8} width={134} height={216} rx={22} fill={c[900]} />
      {/* Écran */}
      <Rect x={74} y={26} width={102} height={78} rx={6} fill={c[700]} />
      <Rect x={82} y={36} width={34} height={34} rx={3} fill={c[300]} />
      <Rect x={122} y={40} width={46} height={6} rx={3} fill={c[100]} />
      <Rect x={122} y={52} width={34} height={6} rx={3} fill={c[300]} />
      <Rect x={82} y={84} width={86} height={5} rx={2} fill={c[900]} />
      <Rect x={82} y={84} width={50} height={5} rx={2} fill={c[300]} />
      <Path d="M156 30 L170 30 L170 44 Z" fill={c[100]} opacity={0.7} />
      {/* Molette */}
      <Circle cx={125} cy={162} r={46} fill={c[700]} />
      <Circle cx={125} cy={162} r={17} fill={c[900]} />
      <Circle cx={119} cy={156} r={4} fill={c[100]} />
      <Rect x={113} y={123} width={24} height={5} rx={2} fill={c[300]} />
      <Path d="M156 156 L166 162 L156 168 Z M166 156 L168 156 L168 168 L166 168 Z" fill={c[300]} />
      <Path d="M94 156 L84 162 L94 168 Z M84 156 L82 156 L82 168 L84 168 Z" fill={c[300]} />
      <Path d="M118 194 L126 199 L118 204 Z M128 194 L131 194 L131 204 L128 204 Z" fill={c[300]} />
    </G>
  );
}

function Smartphone({ c }) {
  return (
    <G transform="rotate(8 120 120)">
      <Rect x={60} y={6} width={120} height={228} rx={22} fill={c[900]} />
      <Rect x={104} y={15} width={32} height={5} rx={2} fill={c[700]} />
      {/* Écran : appli de streaming */}
      <Rect x={70} y={26} width={100} height={182} rx={8} fill={c[300]} />
      <Rect x={84} y={40} width={72} height={72} rx={8} fill={c[700]} />
      <Path
        d="M114 60 L136 55 L136 88 A8 8 0 1 1 130 81 L130 66 L120 68 L120 93 A8 8 0 1 1 114 86 Z"
        fill={c[100]}
      />
      <Path d="M148 30 L164 30 L164 46 Z" fill={c[100]} opacity={0.7} />
      <Rect x={84} y={122} width={52} height={6} rx={3} fill={c[900]} />
      <Rect x={84} y={133} width={36} height={5} rx={2} fill={c[700]} />
      <Rect x={84} y={150} width={72} height={4} rx={2} fill={c[700]} />
      <Rect x={84} y={150} width={42} height={4} rx={2} fill={c[900]} />
      <Circle cx={120} cy={182} r={14} fill={c[900]} />
      <Path d="M115 175 L127 182 L115 189 Z" fill={c[100]} />
      <Path d="M96 176 L88 182 L96 188 Z M88 176 L86 176 L86 188 L88 188 Z" fill={c[900]} />
      <Path d="M144 176 L152 182 L144 188 Z M152 176 L154 176 L154 188 L152 188 Z" fill={c[900]} />
      <Circle cx={120} cy={221} r={6} fill="none" stroke={c[700]} strokeWidth={2} />
    </G>
  );
}

function Earbuds({ c }) {
  // Écouteur : tête ronde, tige qui descend vers le centre (en V)
  const bud = (cx, cy, angle, mirror) => (
    <G key={cx} transform={`rotate(${angle} ${cx} ${cy})`}>
      <Rect x={cx - 11} y={cy + 4} width={22} height={74} rx={11} fill={c[700]} />
      <Ellipse cx={cx} cy={cy} rx={28} ry={29} fill={c[700]} />
      <Ellipse cx={cx + (mirror ? 9 : -9)} cy={cy - 2} rx={10} ry={8} fill={c[900]} />
      <Rect x={cx - 3} y={cy + 66} width={6} height={6} rx={2} fill={c[300]} />
      <Ellipse cx={cx + (mirror ? -12 : 12)} cy={cy - 14} rx={6} ry={4} fill={c[100]} />
    </G>
  );
  return (
    <G>
      {/* Étui ouvert : couvercle relevé derrière, boîtier devant */}
      <Rect x={60} y={116} width={120} height={44} rx={18} fill={c[900]} transform="rotate(-10 120 138)" />
      <Rect x={48} y={138} width={144} height={94} rx={36} fill={c[700]} />
      <Rect x={66} y={150} width={108} height={10} rx={5} fill={c[900]} />
      <Circle cx={120} cy={196} r={5} fill={c[100]} />
      <Rect x={62} y={172} width={8} height={28} rx={4} fill={c[100]} opacity={0.6} />
      {/* Écouteurs, au-dessus de l'étui */}
      {bud(70, 44, -32, false)}
      {bud(170, 44, 32, true)}
    </G>
  );
}

// ---------- Genres ----------

function BassGuitar({ c }) {
  const frets = [46, 62, 78, 94, 110, 126];
  return (
    <G transform="rotate(-35 120 120)">
      {/* Tête et mécaniques */}
      <Rect x={104} y={2} width={32} height={36} rx={8} fill={c[900]} />
      {[10, 22].map((y) => (
        <G key={y}>
          <Circle cx={100} cy={y + 2} r={5} fill={c[300]} />
          <Circle cx={140} cy={y + 2} r={5} fill={c[300]} />
        </G>
      ))}
      {/* Manche */}
      <Rect x={110} y={34} width={20} height={120} fill={c[700]} />
      {frets.map((y) => (
        <Line key={y} x1={110} y1={y} x2={130} y2={y} stroke={c[300]} strokeWidth={2} />
      ))}
      {/* Corps */}
      <Ellipse cx={120} cy={186} rx={54} ry={42} fill={c[900]} />
      <Ellipse cx={120} cy={150} rx={40} ry={32} fill={c[900]} />
      <Ellipse cx={108} cy={178} rx={30} ry={24} fill={c[700]} />
      <Rect x={100} y={160} width={40} height={11} rx={4} fill={c[100]} />
      <Rect x={102} y={196} width={36} height={9} rx={3} fill={c[300]} />
      <Circle cx={152} cy={200} r={6} fill={c[300]} />
      <Circle cx={160} cy={184} r={6} fill={c[300]} />
      {/* Cordes */}
      {[114, 118, 122, 126].map((x) => (
        <Line key={x} x1={x} y1={8} x2={x} y2={200} stroke={c[100]} strokeWidth={1.2} />
      ))}
    </G>
  );
}

function Piano({ c }) {
  // Piano numérique droit vu de face : petit pupitre vide, clavier,
  // caisse basse avec pieds et pédales
  const whiteKeys = 15;
  const whiteW = 204 / whiteKeys;
  const blackAfter = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
  return (
    <G transform="rotate(-5 120 120)">
      {/* Pupitre (vide) */}
      <Rect x={70} y={92} width={100} height={30} rx={4} fill={c[700]} stroke={c[900]} strokeWidth={4} />
      <Rect x={64} y={116} width={112} height={8} rx={3} fill={c[900]} />
      {/* Clavier */}
      <Rect x={10} y={120} width={220} height={46} rx={5} fill={c[900]} />
      {Array.from({ length: whiteKeys }, (_, i) => (
        <Rect key={i} x={18 + i * whiteW} y={130} width={whiteW - 1.5} height={30} rx={2} fill={c[100]} />
      ))}
      {blackAfter.map((i) => (
        <Rect key={i} x={18 + (i + 1) * whiteW - 4.5} y={130} width={8} height={18} rx={1.5} fill={c[900]} />
      ))}
      {/* Caisse basse, pieds et pédales */}
      <Rect x={24} y={164} width={192} height={58} rx={4} fill={c[900]} />
      <Rect x={38} y={172} width={164} height={34} rx={4} fill={c[700]} />
      <Rect x={14} y={162} width={16} height={64} rx={4} fill={c[900]} />
      <Rect x={210} y={162} width={16} height={64} rx={4} fill={c[900]} />
      <Rect x={100} y={212} width={14} height={8} rx={3} fill={c[300]} />
      <Rect x={126} y={212} width={14} height={8} rx={3} fill={c[300]} />
    </G>
  );
}

function DrumMachine({ c }) {
  // Pas allumés : un petit motif rythmique
  const lit = [0, 4, 8, 12, 2, 6, 10, 14];
  return (
    <G transform="rotate(-8 120 120)">
      <Rect x={4} y={56} width={232} height={140} rx={14} fill={c[900]} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <G key={i}>
          <Circle cx={28 + i * 34} cy={84} r={11} fill={c[300]} />
          <Line x1={28 + i * 34} y1={84} x2={28 + i * 34} y2={75} stroke={c[900]} strokeWidth={3} strokeLinecap="round" />
        </G>
      ))}
      <Rect x={16} y={106} width={208} height={14} rx={4} fill={c[700]} />
      <Rect x={22} y={110} width={60} height={6} rx={2} fill={c[300]} />
      {Array.from({ length: 16 }, (_, i) => {
        const row = i < 8 ? 0 : 1;
        const col = i % 8;
        return (
          <Rect
            key={i}
            x={18 + col * 26}
            y={132 + row * 28}
            width={20}
            height={20}
            rx={4}
            fill={lit.includes(i) ? c[100] : c[700]}
          />
        );
      })}
    </G>
  );
}

function Microphone({ c }) {
  const cx = 120;
  const cy = 70;
  const r = 44;
  // Grille : lignes coupées au bord du rond
  const offsets = [-30, -15, 0, 15, 30];
  return (
    <G transform="rotate(28 120 120)">
      <Path d={sparkle(40, 50, 14)} fill={c[100]} />
      <Path d={sparkle(206, 96, 10)} fill={c[100]} />
      <Path d={sparkle(60, 170, 9)} fill={c[300]} />
      <Circle cx={cx} cy={cy} r={r} fill={c[300]} />
      {offsets.map((d) => {
        const half = Math.sqrt(r * r - d * d) - 3;
        return (
          <G key={d}>
            <Line x1={cx - half} y1={cy + d} x2={cx + half} y2={cy + d} stroke={c[700]} strokeWidth={2} />
            <Line x1={cx + d} y1={cy - half} x2={cx + d} y2={cy + half} stroke={c[700]} strokeWidth={2} />
          </G>
        );
      })}
      <Rect x={84} y={106} width={72} height={16} rx={5} fill={c[700]} />
      <Path d="M88 120 L152 120 L138 232 L102 232 Z" fill={c[900]} />
      <Rect x={112} y={146} width={16} height={26} rx={4} fill={c[700]} />
    </G>
  );
}

function Synth({ c }) {
  const whiteKeys = 10;
  const blackAfter = [0, 1, 3, 4, 5, 7, 8];
  return (
    <G transform="rotate(-10 120 120)">
      <Rect x={4} y={64} width={232} height={118} rx={12} fill={c[900]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <G key={i}>
          <Circle cx={26 + i * 28} cy={88} r={9} fill={c[300]} />
          <Line x1={26 + i * 28} y1={88} x2={32 + i * 28} y2={82} stroke={c[900]} strokeWidth={2.5} strokeLinecap="round" />
        </G>
      ))}
      {[172, 194, 216].map((x, i) => (
        <G key={x}>
          <Rect x={x - 2} y={74} width={5} height={30} rx={2} fill={c[700]} />
          <Rect x={x - 8} y={78 + i * 8} width={17} height={7} rx={2} fill={c[100]} />
        </G>
      ))}
      {Array.from({ length: whiteKeys }, (_, i) => (
        <Rect key={i} x={14 + i * 21.5} y={114} width={19.5} height={58} rx={3} fill={c[100]} />
      ))}
      {blackAfter.map((i) => (
        <Rect key={i} x={14 + i * 21.5 + 13} y={114} width={13} height={34} rx={2} fill={c[900]} />
      ))}
    </G>
  );
}

function Sampler({ c }) {
  const lit = [1, 6, 11, 12];
  return (
    <G transform="rotate(7 120 120)">
      <Rect x={24} y={10} width={192} height={220} rx={16} fill={c[900]} />
      {/* Écran avec forme d'onde */}
      <Rect x={40} y={26} width={104} height={52} rx={5} fill={c[300]} />
      <Path
        d="M48 52 L58 52 L62 38 L68 66 L74 44 L80 58 L86 48 L92 56 L98 40 L104 64 L110 50 L136 52"
        fill="none"
        stroke={c[900]}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Circle cx={182} cy={52} r={22} fill={c[700]} />
      <Circle cx={182} cy={52} r={9} fill={c[300]} />
      {Array.from({ length: 16 }, (_, i) => (
        <Rect
          key={i}
          x={54 + (i % 4) * 34}
          y={94 + Math.floor(i / 4) * 33}
          width={28}
          height={28}
          rx={5}
          fill={lit.includes(i) ? c[100] : c[300]}
        />
      ))}
    </G>
  );
}

function Bongos({ c }) {
  // Deux fûts reliés par un pont (le grand à gauche), peaux claires,
  // et quelques traits de frappe au-dessus
  return (
    <G transform="rotate(-6 120 120)">
      {/* Pont */}
      <Rect x={112} y={118} width={34} height={26} rx={6} fill={c[700]} />
      <Path d="M14 98 L24 202 Q66 225.4 108 202 L118 98 Z" fill={c[900]} />
      <Path d="M22 186 Q66 209.4 110 186 L109 196 Q66 219.4 23 196 Z" fill={c[700]} />
      <Rect x={28} y={106} width={8} height={34} rx={3} fill={c[300]} />
      <Rect x={50} y={106} width={8} height={34} rx={3} fill={c[300]} />
      <Rect x={74} y={106} width={8} height={34} rx={3} fill={c[300]} />
      <Rect x={96} y={106} width={8} height={34} rx={3} fill={c[300]} />
      <Ellipse cx={66} cy={98} rx={56} ry={21} fill={c[700]} />
      <Ellipse cx={66} cy={96} rx={48} ry={15} fill={c[300]} />
      <Ellipse cx={50.4} cy={93} rx={16.6} ry={5.4} fill={c[100]} />
      <Path d="M138 116 L148 204 Q180 223.5 212 204 L222 116 Z" fill={c[900]} />
      <Path d="M146 188 Q180 207.5 214 188 L213 198 Q180 217.5 147 198 Z" fill={c[700]} />
      <Rect x={150} y={124} width={8} height={34} rx={3} fill={c[300]} />
      <Rect x={176} y={124} width={8} height={34} rx={3} fill={c[300]} />
      <Rect x={202} y={124} width={8} height={34} rx={3} fill={c[300]} />
      <Ellipse cx={180} cy={116} rx={46} ry={18} fill={c[700]} />
      <Ellipse cx={180} cy={114} rx={38} ry={12} fill={c[300]} />
      <Ellipse cx={167.4} cy={111} rx={13.4} ry={4.5} fill={c[100]} />
      <Path d="M106 70 L114 82 M128 60 L128 78 M150 70 L142 82" fill="none" stroke={c[900]} strokeWidth={5} strokeLinecap="round" />
    </G>
  );
}

const ILLUSTRATIONS = {
  boombox: Boombox,
  ipod: Ipod,
  smartphone: Smartphone,
  earbuds: Earbuds,
  bass: BassGuitar,
  piano: Piano,
  drumMachine: DrumMachine,
  microphone: Microphone,
  synth: Synth,
  sampler: Sampler,
  bongos: Bongos,
};

/** Vrai si un dessin existe pour ce nom (voir stage.illustration). */
export function hasStageIllustration(kind) {
  return !!ILLUSTRATIONS[kind];
}

/**
 * Props :
 *  - kind : nom du dessin (voir ILLUSTRATIONS)
 *  - palette : couleurs du stage
 *  - size? : côté du carré (défaut 240)
 */
export function StageIllustration({ kind, palette, size = SIZE, style }) {
  const Drawing = ILLUSTRATIONS[kind];
  if (!Drawing) return null;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`} style={style}>
      <Drawing c={palette} />
    </Svg>
  );
}

export default StageIllustration;
