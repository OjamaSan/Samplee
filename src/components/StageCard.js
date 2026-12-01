// src/components/StageCard.js
//
// Carte d'un stage, façon pochette : titre en sticker, objet dessiné qui
// dépasse sur la droite (appareil d'écoute de la décennie ou instrument
// du genre, voir StageIllustration ; vinyle à défaut), persos posés
// dessus comme des photos, et une étiquette claire en bas avec le nombre
// de morceaux du stage.

import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AVATARS } from '../data/avatars';
import { hasStageIllustration, StageIllustration } from './StageIllustration';
import {
  getStageTrackCount,
  getThemedStageColors,
  MIN_STAGE_TRACKS,
} from '../data/stages';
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
  // Ghetto blaster posé en bas, persos au-dessus
  boombox: {
    art: { left: 9, top: 104, size: 270 },
    avatars: [
      { left: 24, top: 76, size: 96, rotate: '-6deg' },
      { left: 166, top: 84, size: 96, rotate: '5deg' },
    ],
  },
  // iPod debout à droite, persos en escalier à gauche
  ipod: {
    art: { left: 84, top: 78, size: 240 },
    avatars: [
      { left: 10, top: 86, size: 104, rotate: '-6deg' },
      { left: 30, top: 210, size: 104, rotate: '4deg' },
    ],
  },
  // Smartphone à gauche, persos à droite (miroir de l'iPod)
  smartphone: {
    art: { left: -40, top: 84, size: 260 },
    avatars: [
      { left: 160, top: 86, size: 108, rotate: '6deg' },
      { left: 136, top: 214, size: 108, rotate: '-5deg' },
    ],
  },
  // Écouteurs et étui en haut au centre, persos en bas de part et d'autre
  earbuds: {
    art: { left: 24, top: 70, size: 240 },
    avatars: [
      { left: 8, top: 246, size: 98, rotate: '-7deg' },
      { left: 182, top: 240, size: 98, rotate: '7deg' },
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
  // Synthé au milieu, un perso au-dessus à gauche, l'autre devant à droite
  synth: {
    art: { left: -6, top: 104, size: 300 },
    avatars: [
      { left: 16, top: 80, size: 104, rotate: '-6deg' },
      { left: 166, top: 244, size: 104, rotate: '6deg' },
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

/**
 * - stage : voir data/stages.js
 * - stageLength : nombre de questions choisi dans les réglages ; si le
 *   stage a moins de morceaux, la carte indique la longueur réelle.
 */
export function StageCard({ stage, stageLength }) {
  const trackCount = getStageTrackCount(stage);
  const playable = trackCount >= MIN_STAGE_TRACKS;
  const shortened = playable && stageLength != null && trackCount < stageLength;

  const palette = theme.colors[stage.colorFamily] ?? theme.colors.turquoise;
  const [avatar1, avatar2] = (stage.avatarIds || []).map(getAvatarSource);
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
            <MixSleeve avatarIds={stage.avatarIds} />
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

            {/* Persos */}
            {[avatar1, avatar2].map((source, i) => {
              if (!source) return null;
              const spot = (layout?.avatars ?? DEFAULT_AVATAR_SPOTS)[i];
              return (
                <Image
                  key={i}
                  source={source}
                  style={[
                    styles.avatar,
                    {
                      left: spot.left,
                      top: spot.top,
                      width: spot.size,
                      height: spot.size,
                      borderRadius: Math.round(spot.size * 0.15),
                      transform: [{ rotate: spot.rotate }],
                      borderColor: palette[100],
                    },
                  ]}
                />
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
                {stage.title}
              </Text>
            </View>
          </View>
        </View>

        {/* Étiquette : infos du stage */}
        <View style={[styles.label, { backgroundColor: palette[100] }]}>
          <View style={styles.chipsRow}>
            <View style={[styles.chip, { backgroundColor: palette[200] }]}>
              <Ionicons name="musical-notes" size={14} color={palette[900]} />
              <Text style={[styles.chipText, { color: palette[900] }]}>
                {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
              </Text>
            </View>
            {!playable && (
              <View style={[styles.chip, { backgroundColor: palette[900] }]}>
                <Text style={[styles.chipText, { color: palette[100] }]}>
                  Coming soon
                </Text>
              </View>
            )}
          </View>
          {shortened && (
            <Text style={[styles.noteText, { color: palette[900] }]}>
              Only {trackCount} questions in this stage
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

// Collage : position (dans la pochette) et inclinaison de chaque perso
const MIX_COLLAGE = [
  { left: 12, top: 82, rotate: '-8deg' },
  { left: 106, top: 74, rotate: '6deg' },
  { left: 198, top: 86, rotate: '-4deg' },
  { left: 40, top: 164, rotate: '5deg' },
  { left: 132, top: 156, rotate: '-7deg' },
  { left: 212, top: 174, rotate: '9deg' },
  { left: 8, top: 244, rotate: '-5deg' },
  { left: 76, top: 268, rotate: '4deg' },
  { left: 206, top: 252, rotate: '-9deg' },
  { left: 150, top: 292, rotate: '7deg' },
];

function MixSleeve({ avatarIds = [] }) {
  const families = getThemedStageColors();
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
      {avatars.slice(0, MIX_COLLAGE.length).map((source, i) => (
        <Image
          key={i}
          source={source}
          style={[
            styles.mixAvatar,
            {
              left: MIX_COLLAGE[i].left,
              top: MIX_COLLAGE[i].top,
              transform: [{ rotate: MIX_COLLAGE[i].rotate }],
            },
          ]}
        />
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
  avatar: {
    position: 'absolute',
    borderWidth: 4,
    boxShadow: '0px 6px 12px rgba(0, 0, 0, 0.22)',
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
  mixAvatar: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: theme.colors.rouge[100],
    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.25)',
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
  },
  chipText: {
    ...theme.typography.bodySmCondensed,
    fontSize: 16,
  },
});
