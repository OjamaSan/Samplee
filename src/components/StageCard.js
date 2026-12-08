// src/components/StageCard.js
//
// Carte d'un stage, façon pochette : titre en sticker, objet dessiné qui
// dépasse sur la droite (appareil d'écoute de la décennie ou instrument
// du genre, voir StageIllustration ; vinyle à défaut), persos posés
// dessus comme des photos, et une étiquette claire en bas avec le nombre
// de morceaux du stage. Cette pastille sert aussi de jauge : elle se
// remplit avec les morceaux déjà découverts sur cet appareil.

import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AVATARS } from '../data/avatars';
import { hasStageIllustration, StageIllustration } from './StageIllustration';
import {
  getStageTitle,
  getStageTrackCount,
  getThemedStageColors,
  MIN_STAGE_TRACKS,
} from '../data/stages';
import { useT } from '../i18n';
import { getStageDiscovery, usePlayHistory } from '../lib/playHistory';
import { theme } from '../theme/theme';

export const STAGE_CARD_WIDTH = 300;
export const STAGE_CARD_HEIGHT = 450;
export const STAGE_CARD_RADIUS = 28;

const DISC_SIZE = 230;

// Persos de la carte par défaut (avec le disque)
const DEFAULT_AVATAR_SPOTS = [
  { left: 20, top: 84, size: 124, rotate: '-7deg' },
  { left: 106, top: 184, size: 124, rotate: '5deg' },
];

/**
 * Composition de chaque carte selon son objet (coordonnées dans la
 * pochette, d'environ 288 × 380 ; le titre occupe le haut) :
 *  - art : position et taille du dessin (voir StageIllustration)
 *  - avatars : position, taille et inclinaison des deux persos
 * Chaque objet a sa disposition : les objets larges en bas avec les persos
 * au-dessus, les objets hauts d'un côté avec les persos de l'autre…
 */
const CARD_LAYOUTS = {
  // Décennies : trois persos chacune
  // Ghetto blaster posé en bas, persos en rang au-dessus
  boombox: {
    art: { left: 9, top: 118, size: 270 },
    avatars: [
      { left: 10, top: 78, size: 86, rotate: '-6deg' },
      { left: 101, top: 70, size: 86, rotate: '3deg' },
      { left: 192, top: 80, size: 86, rotate: '7deg' },
    ],
  },
  // iPod debout à droite, persos en zigzag à gauche
  ipod: {
    art: { left: 84, top: 78, size: 240 },
    avatars: [
      { left: 8, top: 78, size: 88, rotate: '-6deg' },
      { left: 36, top: 172, size: 88, rotate: '5deg' },
      { left: 8, top: 266, size: 88, rotate: '-4deg' },
    ],
  },
  // Smartphone à gauche, persos à droite (miroir de l'iPod)
  smartphone: {
    art: { left: -40, top: 84, size: 260 },
    avatars: [
      { left: 184, top: 78, size: 88, rotate: '6deg' },
      { left: 156, top: 172, size: 88, rotate: '-5deg' },
      { left: 184, top: 266, size: 88, rotate: '4deg' },
    ],
  },
  // Écouteurs et étui en haut au centre, persos en rang en dessous
  earbuds: {
    art: { left: 34, top: 58, size: 220 },
    avatars: [
      { left: 10, top: 272, size: 86, rotate: '-7deg' },
      { left: 101, top: 280, size: 86, rotate: '2deg' },
      { left: 192, top: 270, size: 86, rotate: '7deg' },
    ],
  },
  // Basse en diagonale (manche en haut à gauche), persos dans les coins libres
  bass: {
    art: { left: -6, top: 70, size: 300 },
    avatars: [
      { left: 166, top: 84, size: 108, rotate: '6deg' },
      { left: 12, top: 236, size: 108, rotate: '-6deg' },
    ],
  },
  // Piano numérique en bas, persos au-dessus, de part et d'autre du pupitre
  piano: {
    art: { left: 0, top: 88, size: 290 },
    avatars: [
      { left: 16, top: 88, size: 108, rotate: '-6deg' },
      { left: 164, top: 82, size: 108, rotate: '6deg' },
    ],
  },
  // Boîte à rythmes en bas, persos au-dessus (décalés)
  drumMachine: {
    art: { left: 2, top: 140, size: 284 },
    avatars: [
      { left: 16, top: 86, size: 108, rotate: '-5deg' },
      { left: 158, top: 78, size: 108, rotate: '7deg' },
    ],
  },
  // Micro penché à droite, persos l'un sous l'autre à gauche
  microphone: {
    art: { left: 70, top: 72, size: 250 },
    avatars: [
      { left: 12, top: 84, size: 108, rotate: '-6deg' },
      { left: 24, top: 214, size: 108, rotate: '5deg' },
    ],
  },
  // Synthé en bas, persos au-dessus
  synth: {
    art: { left: -6, top: 126, size: 300 },
    avatars: [
      { left: 20, top: 80, size: 106, rotate: '-6deg' },
      { left: 162, top: 74, size: 106, rotate: '6deg' },
    ],
  },
  // Bongos en bas, persos au-dessus de part et d'autre des traits de frappe
  bongos: {
    art: { left: 10, top: 132, size: 264 },
    avatars: [
      { left: 12, top: 84, size: 106, rotate: '-6deg' },
      { left: 168, top: 80, size: 106, rotate: '6deg' },
    ],
  },
  // Sampler en bas à droite, persos sur sa gauche
  sampler: {
    art: { left: 74, top: 112, size: 236 },
    avatars: [
      { left: 12, top: 82, size: 106, rotate: '-7deg' },
      { left: 26, top: 220, size: 106, rotate: '5deg' },
    ],
  },
};
const DISC_GROOVES = [0.92, 0.82, 0.72, 0.62, 0.52];

function getAvatarSource(avatarId) {
  if (!avatarId) return null;
  return AVATARS.find((a) => a.id === avatarId)?.source ?? null;
}

// Tête seule (fond transparent), posée sur la couleur du stage
function getAvatarHead(avatarId) {
  if (!avatarId) return null;
  return AVATARS.find((a) => a.id === avatarId)?.head ?? null;
}

/**
 * - stage : voir data/stages.js
 * - stageLength : nombre de questions choisi dans les réglages ; si le
 *   stage a moins de morceaux, la carte indique la longueur réelle.
 */
export function StageCard({ stage, stageLength }) {
  const t = useT();
  const trackCount = getStageTrackCount(stage);
  const playable = trackCount >= MIN_STAGE_TRACKS;
  const shortened = playable && stageLength != null && trackCount < stageLength;
  const history = usePlayHistory();
  const { discovered } = getStageDiscovery(stage.id, history);
  const started = playable && discovered > 0;
  const completed = playable && trackCount > 0 && discovered >= trackCount;

  const palette = theme.colors[stage.colorFamily] ?? theme.colors.turquoise;
  // Stage « Mix » : pochette en bandes de toutes les couleurs, avec un
  // collage de persos au lieu du disque
  const isMix = stage.type === 'all';
  // Composition propre à l'objet dessiné (sinon : disque + persos par défaut)
  const layout = hasStageIllustration(stage.illustration)
    ? CARD_LAYOUTS[stage.illustration]
    : null;

  return (
    <View style={[styles.shadowWrapper, { boxShadow: `0px 7px 0px ${palette[900]}` }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette[500], borderColor: palette[700] },
        ]}
      >
        {/* Pochette */}
        <View style={styles.sleeve}>
          {isMix ? (
            <MixSleeve avatarIds={stage.avatarIds} shadowColor={palette[900]} />
          ) : (
            <>
            {layout ? (
              <StageIllustration
                kind={stage.illustration}
                palette={palette}
                size={layout.art.size}
                style={[
                  styles.illustration,
                  { left: layout.art.left, top: layout.art.top },
                ]}
              />
            ) : (
            /* Disque (stage sans dessin) */
            <View style={[styles.disc, { backgroundColor: palette[900] }]}>
              {DISC_GROOVES.map((ratio) => (
                <View
                  key={ratio}
                  style={[
                    styles.groove,
                    {
                      width: DISC_SIZE * ratio,
                      height: DISC_SIZE * ratio,
                      borderRadius: (DISC_SIZE * ratio) / 2,
                      borderColor: palette[700],
                    },
                  ]}
                />
              ))}
              <View style={[styles.discLabel, { backgroundColor: palette[300] }]}>
                <View style={[styles.discHole, { backgroundColor: palette[900] }]} />
              </View>
            </View>
            )}

            {/* Persos : têtes sur la couleur du stage, autant que de places */}
            {(layout?.avatars ?? DEFAULT_AVATAR_SPOTS).map((spot, i) => {
              const source = getAvatarHead(stage.avatarIds?.[i]);
              if (!source) return null;
              const radius = Math.round(spot.size * 0.15);
              // L'ombre est portée par un conteneur : sur une Image, elle
              // n'est pas rendue partout
              return (
                <View
                  key={i}
                  style={[
                    styles.avatarShadow,
                    {
                      left: spot.left,
                      top: spot.top,
                      width: spot.size,
                      height: spot.size,
                      borderRadius: radius,
                      transform: [{ rotate: spot.rotate }],
                      boxShadow: `0px 4px 0px ${palette[900]}`,
                    },
                  ]}
                >
                  <Image
                    source={source}
                    style={[
                      styles.avatar,
                      {
                        backgroundColor: palette[500],
                        borderRadius: radius,
                        borderColor: palette[100],
                      },
                    ]}
                  />
                </View>
              );
            })}
            </>
          )}

          {/* Titre en sticker */}
          <View style={styles.titleRow}>
            <View
              style={[
                styles.titleSticker,
                {
                  backgroundColor: palette[100],
                  boxShadow: `0px 4px 0px ${palette[900]}`,
                },
              ]}
            >
              <Text style={[styles.titleText, { color: palette[900] }]} numberOfLines={1}>
                {getStageTitle(stage)}
              </Text>
            </View>
          </View>
        </View>

        {/* Étiquette : infos du stage */}
        <View style={[styles.label, { backgroundColor: palette[100] }]}>
          <View style={styles.chipsRow}>
            <View style={[styles.chip, { backgroundColor: palette[200] }]}>
              {/* Jauge : part des morceaux découverts */}
              {started && !completed && (
                <View
                  style={[
                    styles.chipFill,
                    { width: `${(discovered / trackCount) * 100}%`, backgroundColor: palette[300] },
                  ]}
                />
              )}
              <Ionicons name="musical-notes" size={14} color={palette[900]} />
              <Text style={[styles.chipText, { color: palette[900] }]}>
                {started && !completed
                  ? t('stageCard.discovered', { discovered, total: trackCount })
                  : t('stageCard.tracks', { count: trackCount })}
              </Text>
            </View>
            {completed && (
              <View style={[styles.chip, { backgroundColor: palette[700] }]}>
                <Ionicons name="checkmark-circle" size={14} color={palette[100]} />
                <Text style={[styles.chipText, { color: palette[100] }]}>
                  {t('stageCard.completed')}
                </Text>
              </View>
            )}
            {!playable && (
              <View style={[styles.chip, { backgroundColor: palette[900] }]}>
                <Text style={[styles.chipText, { color: palette[100] }]}>
                  {t('common.comingSoon')}
                </Text>
              </View>
            )}
          </View>
          {shortened && (
            <Text style={[styles.noteText, { color: palette[900] }]}>
              {t('stageCard.onlyQuestions', { count: trackCount })}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

export default StageCard;

// Bandes obliques aux couleurs des autres stages
const MIX_STRIPE_WIDTH = 34;
const MIX_STRIPE_COUNT = 22;

// Collage du Mix : grille de 3 colonnes × 4 rangées, emplacements dans
// l'ordre de AVATARS (deux par genre). Les deux persos d'un même genre
// sont placés loin l'un de l'autre pour mélanger les couleurs.
const MIX_COLLAGE = [
  { left: 12, top: 74, rotate: '-8deg' }, // house
  { left: 200, top: 218, rotate: '-9deg' }, // house
  { left: 106, top: 72, rotate: '6deg' }, // rnb
  { left: 106, top: 224, rotate: '4deg' }, // rnb
  { left: 200, top: 78, rotate: '-4deg' }, // pop
  { left: 12, top: 216, rotate: '-5deg' }, // pop
  { left: 28, top: 148, rotate: '5deg' }, // edm
  { left: 120, top: 288, rotate: '-6deg' }, // edm
  { left: 120, top: 142, rotate: '-7deg' }, // rap
  { left: 206, top: 292, rotate: '5deg' }, // rap
  { left: 206, top: 152, rotate: '8deg' }, // reggaeton
  { left: 28, top: 292, rotate: '7deg' }, // reggaeton
];

// Ordre des bandes, choisi à l'œil : on évite de coller les couleurs qui se
// ressemblent (cobalt/violet, bleu/turquoise, vert/turquoise…), y compris
// d'une répétition du motif à la suivante. Une couleur de stage absente de
// cette liste est ajoutée à la fin.
const MIX_STRIPE_ORDER = ['turquoise', 'cobalt', 'blue', 'yellow', 'green', 'purple'];

function getMixStripeFamilies() {
  const themed = getThemedStageColors();
  return [
    ...MIX_STRIPE_ORDER.filter((f) => themed.includes(f)),
    ...themed.filter((f) => !MIX_STRIPE_ORDER.includes(f)),
  ];
}

function MixSleeve({ avatarIds = [], shadowColor }) {
  const families = getMixStripeFamilies();
  const avatars = avatarIds.map(getAvatarSource).filter(Boolean);

  return (
    <>
      <View style={styles.mixStripes} pointerEvents="none">
        {Array.from({ length: MIX_STRIPE_COUNT }, (_, i) => {
          const family = theme.colors[families[i % families.length]];
          return (
            <View
              key={i}
              style={[styles.mixStripe, { backgroundColor: family[500] }]}
            />
          );
        })}
      </View>
      {/* Même ombre nette que les vignettes des autres stages, portée
          par un conteneur (sur une Image, elle n'est pas rendue partout) */}
      {avatars.slice(0, MIX_COLLAGE.length).map((source, i) => (
        <View
          key={i}
          style={[
            styles.mixAvatarShadow,
            {
              left: MIX_COLLAGE[i].left,
              top: MIX_COLLAGE[i].top,
              transform: [{ rotate: MIX_COLLAGE[i].rotate }],
              boxShadow: `0px 4px 0px ${shadowColor}`,
            },
          ]}
        >
          <Image source={source} style={styles.mixAvatar} />
        </View>
      ))}
    </>
  );
}


const styles = StyleSheet.create({
  shadowWrapper: {
    width: STAGE_CARD_WIDTH,
    height: STAGE_CARD_HEIGHT,
    borderRadius: STAGE_CARD_RADIUS,
  },
  card: {
    flex: 1,
    borderRadius: STAGE_CARD_RADIUS,
    borderWidth: 6,
    overflow: 'hidden',
  },
  sleeve: {
    flex: 1,
    overflow: 'hidden',
  },
  disc: {
    position: 'absolute',
    width: DISC_SIZE,
    height: DISC_SIZE,
    borderRadius: DISC_SIZE / 2,
    right: -78,
    top: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Objet dessiné, derrière les persos (position : voir CARD_LAYOUTS)
  illustration: {
    position: 'absolute',
  },
  groove: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  discLabel: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discHole: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  // Ombre nette sous la vignette, comme le titre en sticker
  avatarShadow: {
    position: 'absolute',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderWidth: 4,
  },
  // Bloc de bandes plus grand que la carte, incliné : les bords
  // restent couverts malgré la rotation
  mixStripes: {
    position: 'absolute',
    width: MIX_STRIPE_WIDTH * MIX_STRIPE_COUNT,
    height: STAGE_CARD_HEIGHT * 1.6,
    left: (STAGE_CARD_WIDTH - MIX_STRIPE_WIDTH * MIX_STRIPE_COUNT) / 2,
    top: -STAGE_CARD_HEIGHT * 0.3,
    flexDirection: 'row',
    transform: [{ rotate: '25deg' }],
  },
  mixStripe: {
    width: MIX_STRIPE_WIDTH,
    height: '100%',
  },
  mixAvatarShadow: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 14,
  },
  mixAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    borderWidth: 3,
    borderColor: theme.colors.rouge[100],
  },
  titleRow: {
    position: 'absolute',
    top: 22,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  titleSticker: {
    maxWidth: STAGE_CARD_WIDTH - 60,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 14,
    transform: [{ rotate: '-4deg' }],
  },
  titleText: {
    ...theme.typography.headingMd,
    fontSize: 26,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  label: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 10,
  },
  noteText: {
    ...theme.typography.bodySmCondensed,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  chipFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  chipText: {
    ...theme.typography.bodySmCondensed,
    fontSize: 16,
  },
});
