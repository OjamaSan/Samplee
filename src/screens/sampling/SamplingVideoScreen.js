// src/screens/sampling/SamplingVideoScreen.js
//
// Vidéo « What is sampling? » : petite animation où Thomas et Guy-Man
// (Daft Punk) transforment un disque de 1980 en Robot Rock. Le script, les
// sous-titres et le minutage sont dans src/data/samplingVideo.js.
//
// Tout part d'un seul appui sur « Lecture » : les sons sont programmés
// d'avance (voir lib/audioSequence.js) et l'image suit l'horloge, ce qui
// garde répliques, sous-titres et animations calés sur le son.

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AVATARS } from '../../data/avatars';
import { getQuestionById } from '../../data/questions';
import {
  buildSamplingTimeline,
  getGroove,
  getPlayingRecord,
  getRecordAppearance,
  SAMPLING_QUESTION_ID,
} from '../../data/samplingVideo';
import { useLanguage, useT } from '../../i18n';
import { useAudioSequence } from '../../lib/audioSequence';
import { USE_NATIVE_DRIVER } from '../../lib/motion';
import { theme } from '../../theme/theme';
import { SamplingCharacter, Vinyl } from './SamplingCharacters';

// Personnages : avatars house (voir src/data/avatars.js)
const SPEAKERS = {
  guyman: {
    avatarId: 'hs_02',
    color: '#F2C94C', // casque doré
    bodyColor: '#1C1C22',
    // Bouche en pixels rouges sur la visière (fractions de la tête)
    pixelMouth: { x: 0.5, y: 0.6, pixels: 4, pixel: 0.04, color: '#FF2A2A' },
  },
  thomas: {
    avatarId: 'hs_01',
    color: '#B9CDEB', // casque argenté
    bodyColor: '#2A2A33',
    // Bouche dessinée sur l'avatar (fractions de la tête)
    mouth: { x: 0.507, y: 0.775, width: 0.17 },
  },
};

/** Tête de l'avatar (fond transparent). */
function getHead(avatarId) {
  return AVATARS.find((a) => a.id === avatarId)?.head ?? null;
}

const FRAME_COLOR = theme.colors.cobalt[900];
const FLOOR_COLOR = '#29358A';
const SLOT_GAP = 12;
const FRAME_PADDING = 16;

/**
 * - onBack : quitter la vidéo
 * - continueLabel / onContinue : bouton affiché à la fin (ex. « On joue ! »
 *   quand la vidéo est proposée avant une partie) ; sinon « Retour »
 */
// Haut-parleur : ses ondes s'animent pendant la vidéo
const SOUND_ICONS = ['volume-low', 'volume-medium', 'volume-high', 'volume-medium'];
const SOUND_STEP_MS = 260;

function SoundIcon({ playing, label }) {
  const [frame, setFrame] = useState(2);
  useEffect(() => {
    if (!playing) {
      setFrame(2);
      return undefined;
    }
    const id = setInterval(() => setFrame((f) => (f + 1) % SOUND_ICONS.length), SOUND_STEP_MS);
    return () => clearInterval(id);
  }, [playing]);
  return (
    <View accessible accessibilityLabel={label}>
      <Ionicons name={SOUND_ICONS[frame]} size={28} color={theme.colors.rouge[100]} />
    </View>
  );
}

export function SamplingVideoScreen({ onBack, continueLabel, onContinue }) {
  const t = useT();
  const { language } = useLanguage();
  const question = getQuestionById(SAMPLING_QUESTION_ID);
  const timeline = useMemo(() => buildSamplingTimeline(question), [question]);
  const sources = useMemo(() => timeline.clips.map((clip) => clip.source), [timeline]);
  const audio = useAudioSequence(sources);

  const [phase, setPhase] = useState('idle'); // idle | playing | ended
  const [elapsed, setElapsed] = useState(0);
  const [frameWidth, setFrameWidth] = useState(360);
  const startRef = useRef(0);

  // Horloge de la vidéo
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const id = setInterval(() => {
      const now = (Date.now() - startRef.current) / 1000;
      if (now >= timeline.total) {
        setElapsed(timeline.total);
        setPhase('ended');
      } else {
        setElapsed(Math.max(0, now));
      }
    }, 50);
    return () => clearInterval(id);
  }, [phase, timeline.total]);

  const handlePlay = () => {
    startRef.current = audio.start(timeline.clips.map(({ source, ...when }) => when));
    setElapsed(0);
    setPhase('playing');
  };

  // ----- état de la scène à l'instant `elapsed` -----
  const time = phase === 'idle' ? -1 : elapsed;
  const step = timeline.steps.find((s) => time >= s.start && time < s.end) ?? null;
  const speaker = step?.kind === 'line' ? step.speaker : null;
  // Disque qui joue : son vinyle est sorti, il rentre quand il s'arrête
  const playingRecord = getPlayingRecord(step, time);
  // Musique : les persos hochent la tête en rythme
  const grooveNow = getGroove(step, time);
  const grooveBeatMs = grooveNow ? 60000 / grooveNow.bpm : null;
  const grooveOriginMs = grooveNow ? startRef.current + grooveNow.origin * 1000 : null;
  const groove = useMemo(
    () => (grooveBeatMs ? { beatMs: grooveBeatMs, originMs: grooveOriginMs } : null),
    [grooveBeatMs, grooveOriginMs]
  );
  const isShown = (record) => time >= getRecordAppearance(timeline.steps, record);
  const subtitle = (() => {
    if (step?.kind !== 'line') return null;
    const local = time - step.audioStart;
    const cue = [...step.subtitles].reverse().find((c) => c.at <= local);
    return cue ? cue[language] ?? cue.en : null;
  })();
  const musicCaption = playingRecord
    ? playingRecord === 'original'
      ? question?.title
      : question?.answerTitle
    : null;

  // ----- tailles -----
  const inner = frameWidth - FRAME_PADDING * 2;
  const slot = Math.min(130, (inner - SLOT_GAP * 2) / 3);
  const headSize = Math.min(150, inner * 0.32);

  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
      <View style={styles.backButtonWrapper}>
        <Button variant="light" tone="rouge" size="sm" title={t('common.back')} onPress={onBack} />
      </View>
      {/* Titre et haut-parleur : la vidéo a du son, il faut l'activer */}
      <View style={styles.titleRow}>
        <Text style={[theme.typography.headingLg, styles.title]}>{t('samplingVideo.title')}</Text>
        <SoundIcon playing={phase === 'playing'} label={t('samplingVideo.soundOn')} />
      </View>

      <View
        style={styles.frame}
        onLayout={(e) => setFrameWidth(e.nativeEvent.layout.width)}
      >
        {/* Pochettes et vinyle */}
        <Records
          slot={slot}
          question={question}
          showOriginal={isShown('original')}
          showSampler={isShown('sampler')}
          playingRecord={playingRecord}
          sampledInLabel={t('samplingVideo.sampledIn')}
        />

        {/* Personnages */}
        <View style={styles.stage}>
          <View style={[styles.floor, { height: headSize * 0.32 }]} />
          <View style={styles.characters}>
            <SamplingCharacter
              head={getHead(SPEAKERS.guyman.avatarId)}
              size={headSize}
              speaking={speaker === 'guyman'}
              groove={groove}
              pixelMouth={SPEAKERS.guyman.pixelMouth}
              bodyColor={SPEAKERS.guyman.bodyColor}
            />
            <ThomasEntrance phase={phase} distance={frameWidth / 2 + headSize}>
              <SamplingCharacter
                head={getHead(SPEAKERS.thomas.avatarId)}
                size={headSize}
                speaking={speaker === 'thomas'}
                groove={groove}
                mouth={SPEAKERS.thomas.mouth}
                bodyColor={SPEAKERS.thomas.bodyColor}
              />
            </ThomasEntrance>
          </View>
        </View>

        {/* Sous-titres */}
        <View style={styles.subtitleBox}>
          {subtitle ? (
            <Text style={styles.subtitle}>
              <Text style={[styles.speakerName, { color: SPEAKERS[speaker].color }]}>
                {t(`samplingVideo.speakers.${speaker}`)}
                {'  '}
              </Text>
              {subtitle}
            </Text>
          ) : musicCaption ? (
            <Text style={[styles.subtitle, styles.musicCaption]}>♪ {musicCaption}</Text>
          ) : null}
        </View>

        {/* Avant / après la vidéo */}
        {phase !== 'playing' && (
          <Pressable
            onPress={audio.ready ? handlePlay : undefined}
            disabled={!audio.ready}
            accessibilityRole="button"
            accessibilityLabel={t(phase === 'ended' ? 'samplingVideo.replay' : 'samplingVideo.play')}
            style={[styles.overlay, phase === 'ended' && styles.overlayEnded]}
          >
            <View style={styles.playCircle}>
              <Text style={styles.playIcon}>{phase === 'ended' ? '↻' : '▶'}</Text>
            </View>
            <Text style={styles.overlayText}>
              {!audio.ready
                ? t('samplingVideo.loading')
                : t(phase === 'ended' ? 'samplingVideo.replay' : 'samplingVideo.play')}
            </Text>
          </Pressable>
        )}
      </View>

      {phase === 'ended' && (
        <View style={styles.endButton}>
          <Button
            title={continueLabel ?? t('common.back')}
            variant="solid"
            tone="green"
            size="lg"
            onPress={onContinue ?? onBack}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

/** Thomas entre par la droite en sautillant au début de la vidéo. */
function ThomasEntrance({ phase, distance, children }) {
  const enter = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (phase === 'idle') {
      enter.setValue(0);
      return undefined;
    }
    if (phase !== 'playing') return undefined;
    enter.setValue(0);
    const hops = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 130, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(hop, { toValue: 0, duration: 130, useNativeDriver: USE_NATIVE_DRIVER }),
      ]),
      { iterations: 4 }
    );
    const walk = Animated.timing(enter, {
      toValue: 1,
      duration: 1040,
      easing: Easing.out(Easing.quad),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    walk.start();
    hops.start();
    return () => {
      walk.stop();
      hops.stop();
    };
  }, [phase, enter, hop]);

  return (
    <Animated.View
      style={{
        transform: [
          { translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) },
          { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Rangée de trois cases : pochette d'origine, vinyle (ou flèche « samplé
 * dans »), pochette du morceau qui l'a samplé. Chaque disque a son vinyle,
 * qui sort de sa pochette vers la case du milieu quand il joue.
 */
function Records({ slot, question, showOriginal, showSampler, playingRecord, sampledInLabel }) {
  const vinylSize = slot * 0.92;
  const travel = (slot + SLOT_GAP) * 0.7;
  const showArrow = showOriginal && showSampler && !playingRecord;
  const vinylLeft = slot + SLOT_GAP + (slot - vinylSize) / 2;
  const vinylTop = (slot - vinylSize) / 2;

  return (
    <View style={{ width: slot * 3 + SLOT_GAP * 2, alignSelf: 'center' }}>
      <View style={{ height: slot }}>
        {/* Vinyles (sous les pochettes) */}
        <VinylSlot
          size={vinylSize}
          left={vinylLeft}
          top={vinylTop}
          from={-travel}
          out={playingRecord === 'original'}
          label={question?.coverSource}
        />
        <VinylSlot
          size={vinylSize}
          left={vinylLeft}
          top={vinylTop}
          from={travel}
          out={playingRecord === 'sampler'}
          label={question?.answerCoverSource}
        />

        {showArrow && (
          <View style={[styles.arrowSlot, { left: slot + SLOT_GAP, width: slot, height: slot }]}>
            <Text style={styles.arrow}>→</Text>
            <Text style={styles.arrowLabel}>{sampledInLabel}</Text>
          </View>
        )}

        <Cover source={question?.coverSource} visible={showOriginal} size={slot} left={0} />
        <Cover
          source={question?.answerCoverSource}
          visible={showSampler}
          size={slot}
          left={(slot + SLOT_GAP) * 2}
        />
      </View>

      <View style={styles.captions}>
        <Text style={[styles.caption, { width: slot }]} numberOfLines={3}>
          {showOriginal ? question?.title : ''}
        </Text>
        <Text style={[styles.caption, { width: slot }]} numberOfLines={3}>
          {showSampler ? question?.answerTitle : ''}
        </Text>
      </View>
    </View>
  );
}

/**
 * Vinyle d'un disque : rangé derrière sa pochette (décalé de `from`), il en
 * sort et tourne tant que `out` est vrai.
 */
function VinylSlot({ size, left, top, from, out, label }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(progress, {
      toValue: out ? 1 : 0,
      friction: 8,
      tension: 60,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [out, progress]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.vinylSlot,
        {
          left,
          top,
          // Le vinyle qui sort passe au-dessus de celui qui rentre
          zIndex: out ? 1 : 0,
          opacity: progress,
          transform: [
            { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) },
          ],
        },
      ]}
    >
      <Vinyl size={size} spinning={out} label={label} />
    </Animated.View>
  );
}

function Cover({ source, visible, size, left }) {
  const appear = useRef(new Animated.Value(visible ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(appear, {
      toValue: visible ? 1 : 0,
      friction: 6,
      tension: 80,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [visible, appear]);
  return (
    <Animated.View
      style={[
        styles.cover,
        {
          left,
          width: size,
          height: size,
          opacity: appear,
          transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
        },
      ]}
    >
      {source ? <Image source={source} style={{ width: size, height: size, borderRadius: 6 }} /> : null}
    </Animated.View>
  );
}

export default SamplingVideoScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  title: {
    color: theme.colors.rouge[100],
    flexShrink: 1,
  },
  frame: {
    backgroundColor: FRAME_COLOR,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: theme.colors.rouge[700],
    padding: FRAME_PADDING,
    paddingTop: 20,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  vinylSlot: {
    position: 'absolute',
    zIndex: 1,
  },
  cover: {
    position: 'absolute',
    top: 0,
    zIndex: 2,
    borderRadius: 6,
    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)',
  },
  arrowSlot: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    ...theme.typography.headingLg,
    color: theme.colors.cobalt[100],
  },
  arrowLabel: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.cobalt[100],
    textAlign: 'center',
  },
  captions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    minHeight: 48,
  },
  caption: {
    ...theme.typography.bodySmCondensed,
    fontSize: 13,
    lineHeight: 16,
    color: theme.colors.cobalt[100],
    textAlign: 'center',
  },
  stage: {
    marginTop: 8,
    justifyContent: 'flex-end',
  },
  floor: {
    position: 'absolute',
    left: -FRAME_PADDING,
    right: -FRAME_PADDING,
    bottom: 0,
    backgroundColor: FLOOR_COLOR,
  },
  characters: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  subtitleBox: {
    minHeight: 72,
    marginTop: 12,
    justifyContent: 'center',
  },
  subtitle: {
    ...theme.typography.bodyMd,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  speakerName: {
    fontFamily: 'Poppins-SemiBold',
  },
  musicCaption: {
    fontStyle: 'italic',
    color: theme.colors.cobalt[100],
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: 'rgba(20, 24, 70, 0.55)',
  },
  overlayEnded: {
    backgroundColor: 'rgba(20, 24, 70, 0.35)',
  },
  playCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.colors.rouge[100],
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 5px 0px ${theme.colors.rouge[700]}`,
  },
  playIcon: {
    fontSize: 36,
    lineHeight: 40,
    color: theme.colors.rouge[700],
  },
  overlayText: {
    ...theme.typography.headingSm,
    color: '#FFFFFF',
  },
  endButton: {
    marginTop: 24,
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
});
