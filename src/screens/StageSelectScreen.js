// src/screens/StageSelectScreen.js

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Pressable,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { theme } from '../theme/theme';
import {
  DIFFICULTIES,
  DIFFICULTY_WHEN_PICKER_HIDDEN,
  SHOW_DIFFICULTY_PICKER,
  normalizeDifficulty,
} from '../config/gameConfig';
import { Button } from '../components/Button';
import { useT } from '../i18n';
import { ScreenContainer } from '../components/ScreenContainer';
import { getStagesOfType, isStagePlayable, STAGE_TYPES } from '../data/stages';
import { useLayout } from '../lib/useLayout';
import {
  STAGE_CARD_HEIGHT,
  STAGE_CARD_RADIUS,
  STAGE_CARD_WIDTH,
  StageCard,
} from '../components/StageCard';

const CARD_WIDTH = STAGE_CARD_WIDTH;
const CARD_HEIGHT = STAGE_CARD_HEIGHT;
const SCREEN_HORIZONTAL_PADDING = 24; // comme PlayerSetup

// Carrousel : écart horizontal entre deux cartes, et ressort du calage
const CARD_SPACING = CARD_WIDTH * 0.62;
const SPRING = { damping: 18, stiffness: 160, mass: 0.9 };
const SWIPE_THRESHOLD = 40;

// Taille des boutons flèches (bouton "lg" carré) et ombre de la carte
const ARROW_BUTTON_SIZE = 75;
const CARD_SHADOW = 7;
// Part de la largeur du carrousel que peut occuper la carte centrale,
// pour laisser dépasser les voisines sur les côtés.
const CARD_MAX_WIDTH_RATIO = 0.8;
// Grand écran : la carte peut grandir un peu si la hauteur le permet
const CARD_MAX_SCALE_WIDE = 1.2;
// Échelle des cartes à 2 crans du centre (voir CarouselCard)
const FAR_CARD_SCALE = 0.65;
// Largeur max des titre et boutons (le carrousel, lui, prend tout l'écran)
const CONTROLS_MAX_WIDTH = 500;

const wrapIndex = (index, count) => ((index % count) + count) % count;

/**
 * Sélection du stage : deux onglets (par genre, par décennie), chacun
 * avec son carrousel, et la difficulté du stage à lancer.
 *  - stageLength : nombre de questions choisi dans les réglages
 *  - initialDifficulty : difficulté pré-sélectionnée (celle du stage
 *    précédent de la partie)
 *  - onPlay(stage, difficulty)
 */
export function StageSelectScreen({
  onBack,
  onPlay,
  stageLength,
  initialDifficulty,
} = {}) {
  const t = useT();
  const [type, setType] = useState(STAGE_TYPES[0].id);
  // Sélecteur masqué (voir SHOW_DIFFICULTY_PICKER) : difficulté imposée
  const [difficulty, setDifficulty] = useState(() =>
    normalizeDifficulty(
      SHOW_DIFFICULTY_PICKER ? initialDifficulty : DIFFICULTY_WHEN_PICKER_HIDDEN
    )
  );
  const stages = getStagesOfType(type);

  const tabs = (
    <View style={styles.tabsRow} accessibilityRole="tablist">
      {STAGE_TYPES.map((stageType) => {
        const selected = stageType.id === type;
        return (
          <Pressable
            key={stageType.id}
            onPress={() => setType(stageType.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
              {t(`stageSelect.tabs.${stageType.id}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <StagePicker
      // Nouveau carrousel (revenu au premier stage) à chaque onglet
      key={type}
      stages={stages}
      tabs={tabs}
      difficultyPicker={
        SHOW_DIFFICULTY_PICKER ? (
          <DifficultyPicker value={difficulty} onChange={setDifficulty} />
        ) : null
      }
      onBack={onBack}
      onPlay={(stage) => onPlay?.(stage, difficulty)}
      stageLength={stageLength}
    />
  );
}

// Difficulté du stage à lancer : pondère le tirage de ses questions
function DifficultyPicker({ value, onChange }) {
  const t = useT();
  return (
    <View style={styles.difficultyRow}>
      <Text style={styles.difficultyLabel}>{t('stageSelect.difficulty')}</Text>
      <View
        style={styles.difficultyOptions}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('stageSelect.difficulty')}
      >
        {DIFFICULTIES.map((id) => {
          const selected = id === value;
          return (
            <Pressable
              key={id}
              onPress={() => onChange(id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.difficultyOption, selected && styles.difficultyOptionSelected]}
            >
              <Text
                style={[
                  styles.difficultyText,
                  selected && styles.difficultyTextSelected,
                ]}
              >
                {t(`difficulty.${id}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function StagePicker({
  stages,
  tabs,
  difficultyPicker,
  onBack,
  onPlay,
  stageLength,
}) {
  const t = useT();
  const count = stages.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const { isWide } = useLayout();

  // Position du carrousel en "nombre de cartes" (non bornée : le carrousel
  // boucle). Elle suit le doigt pendant le swipe, puis se cale en douceur.
  const position = useSharedValue(0);
  const targetRef = useRef(0);

  // Échelle des cartes : la carte (300×450) rétrécit pour tenir dans la
  // place disponible (petits écrans, navigateur mobile avec ses barres).
  const fit = useSharedValue(1);
  const fitRef = useRef(1);
  // Opacité des cartes à 2 crans du centre : visibles seulement si le
  // carrousel est assez large pour les montrer en entier.
  const farOpacity = useSharedValue(0);

  const handleCarouselLayout = (event) => {
    const { width, height } = event.nativeEvent.layout;
    if (!width || !height) return;
    const next = Math.min(
      isWide ? CARD_MAX_SCALE_WIDE : 1,
      height / (CARD_HEIGHT + CARD_SHADOW),
      (width * CARD_MAX_WIDTH_RATIO) / CARD_WIDTH
    );
    fitRef.current = next;
    fit.value = next;

    const farCardEdge =
      (2 * CARD_SPACING + (CARD_WIDTH * FAR_CARD_SCALE) / 2) * next;
    farOpacity.value = count >= 5 && width / 2 >= farCardEdge ? 0.7 : 0;
  };

  const goTo = (target) => {
    targetRef.current = target;
    setCurrentIndex(wrapIndex(target, count));
    position.value = withSpring(target, SPRING);
  };

  const handleNext = () => goTo(targetRef.current + 1);
  const handlePrev = () => goTo(targetRef.current - 1);

  // Tap sur une carte voisine : on la ramène au centre par le plus court chemin
  const handleCardPress = (index) => {
    const current = targetRef.current;
    let delta = wrapIndex(index - current, count);
    if (delta > count / 2) delta -= count;
    if (delta !== 0) goTo(current + delta);
  };

  // Swipe : les cartes suivent le doigt, puis se calent sur la plus proche
  // (au moins une carte d'écart dès que le geste dépasse le seuil).
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => {
        position.value = targetRef.current - g.dx / (CARD_SPACING * fitRef.current);
      },
      onPanResponderRelease: (_, g) => {
        const start = targetRef.current;
        let steps = Math.round(-g.dx / (CARD_SPACING * fitRef.current));
        if (steps === 0 && Math.abs(g.dx) > SWIPE_THRESHOLD) {
          steps = g.dx < 0 ? 1 : -1;
        }
        goTo(start + steps);
      },
      onPanResponderTerminate: () => goTo(targetRef.current),
    })
  ).current;

  if (!stages || stages.length === 0) {
    return (
      <ScreenContainer style={styles.container}>
        <Text style={[theme.typography.headingLg, styles.title]}>
          {t('stageSelect.title')}
        </Text>
        <Text style={styles.emptyText}>
          {t('stageSelect.empty')}
        </Text>
      </ScreenContainer>
    );
  }

  const currentStage = stages[currentIndex];
  const isPlayable = isStagePlayable(currentStage);

  const handlePlay = () => {
    if (!isPlayable) return;
    if (onPlay) {
      onPlay(currentStage);
    }
  };

  const backButton = onBack && (
    <View style={styles.backButtonWrapper}>
      <Button
        variant="light"
        tone="rouge"
        size="sm"
        title={t('common.back')}
        onPress={onBack}
      />
    </View>
  );

  return (
    <ScreenContainer style={styles.container} contentStyle={styles.content}>
      {/* Back + titre : sur une ligne sur grand écran */}
      {isWide ? (
        <View style={[styles.controlsColumn, styles.headerRowWide]}>
          <View style={styles.headerSide}>{backButton}</View>
          <Text style={[theme.typography.headingLg, styles.title, styles.titleWide]}>
            {t('stageSelect.title')}
          </Text>
          <View style={styles.headerSide} />
        </View>
      ) : (
        <View style={styles.controlsColumn}>
          <View style={styles.headerRow}>{backButton}</View>
          <Text style={[theme.typography.headingLg, styles.title]}>
            {t('stageSelect.title')}
          </Text>
        </View>
      )}
      <View style={styles.controlsColumn}>{tabs}</View>

      {/* Carrousel des stages (toute la largeur de l'écran) */}
      <View style={styles.cardWrapper}>
        <View
          style={styles.swipeZone}
          onLayout={handleCarouselLayout}
          {...panResponder.panHandlers}
        >
          {stages.map((stage, index) => (
            <CarouselCard
              key={stage.id}
              stage={stage}
              stageLength={stageLength}
              index={index}
              count={count}
              position={position}
              fit={fit}
              farOpacity={farOpacity}
              onPress={() => handleCardPress(index)}
            />
          ))}
        </View>
      </View>

      {/* Difficulté du stage, puis boutons : ←  Play  → */}
      {difficultyPicker && (
        <View style={[styles.controlsColumn, styles.difficultyWrapper]}>
          {difficultyPicker}
        </View>
      )}
      <View style={[styles.controlsColumn, styles.controlsRow]}>
        <View style={styles.arrowButtonWrapper}>
          <Button
            variant="solid"
            tone="blue"
            size="lg"
            onPress={handlePrev}
            icon={<Text style={styles.iconText}>◀</Text>}
          />
        </View>

        <View style={styles.playButtonWrapper}>
          <Button
            variant="solid"
            tone="green"
            size="lg"
            title={t('common.play')}
            minWidth={0}
            onPress={handlePlay}
            disabled={!isPlayable}
          />
        </View>

        <View style={styles.arrowButtonWrapper}>
          <Button
            variant="solid"
            tone="blue"
            size="lg"
            onPress={handleNext}
            icon={<Text style={styles.iconText}>▶</Text>}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

export default StageSelectScreen;

/**
 * Une carte du carrousel. Sa place dépend de son écart avec la position
 * courante : au centre en grand, les voisines plus petites, plus sombres
 * et derrière, les autres cachées.
 */
function CarouselCard({
  stage,
  stageLength,
  index,
  count,
  position,
  fit,
  farOpacity,
  onPress,
}) {
  const cardStyle = useAnimatedStyle(() => {
    // Écart (en cartes) le plus court, le carrousel bouclant
    let offset = (((index - position.value) % count) + count) % count;
    if (offset > count / 2) offset -= count;
    const distance = Math.abs(offset);

    return {
      zIndex: Math.round(100 - distance * 10),
      // À 2 crans : visible ou non selon la place (farOpacity) ; au-delà,
      // la carte s'efface avant de "boucler" de l'autre côté.
      opacity: interpolate(
        distance,
        [0, 1, 2, 2.5],
        [1, 1, farOpacity.value, 0],
        'clamp'
      ),
      transform: [
        { translateX: offset * CARD_SPACING * fit.value },
        {
          scale:
            fit.value *
            interpolate(distance, [0, 1, 2], [1, 0.8, FAR_CARD_SCALE], 'clamp'),
        },
      ],
    };
  });

  const shadeStyle = useAnimatedStyle(() => {
    let offset = (((index - position.value) % count) + count) % count;
    if (offset > count / 2) offset -= count;
    return {
      opacity: interpolate(Math.abs(offset), [0, 1], [0, 0.45], 'clamp'),
    };
  });

  return (
    <Animated.View style={[styles.carouselItem, cardStyle]}>
      <Pressable onPress={onPress}>
        <StageCard stage={stage} stageLength={stageLength} />
        {/* Assombrissement des cartes en arrière-plan */}
        <Animated.View pointerEvents="none" style={[styles.cardShade, shadeStyle]} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
    paddingHorizontal: SCREEN_HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 24,
    flex: 1,
    justifyContent: 'space-between',
  },
  // Le contenu prend toute la largeur (pour le carrousel) ; titre et
  // boutons restent dans une colonne centrée (controlsColumn).
  content: {
    maxWidth: '100%',
  },
  controlsColumn: {
    width: '100%',
    maxWidth: CONTROLS_MAX_WIDTH,
    alignSelf: 'center',
  },
  headerRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerSide: {
    width: 120,
  },
  titleWide: {
    flex: 1,
    marginBottom: 0,
  },
  headerRow: {
    marginBottom: 16,
    minHeight: 32,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginBottom: 16,
  },
  tabsRow: {
    marginTop: 4,
    marginBottom: 12,
    flexDirection: 'row',
    alignSelf: 'center',
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 999,
  },
  tabSelected: {
    backgroundColor: theme.colors.rouge[100],
  },
  tabText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
  },
  tabTextSelected: {
    color: theme.colors.rouge[700],
  },
  difficultyWrapper: {
    marginTop: 16,
  },
  difficultyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  difficultyLabel: {
    ...theme.typography.headingSm,
    color: theme.colors.rouge[100],
  },
  difficultyOptions: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  difficultyOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 10,
  },
  difficultyOptionSelected: {
    backgroundColor: theme.colors.rouge[100],
  },
  difficultyText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
  },
  difficultyTextSelected: {
    color: theme.colors.rouge[700],
  },
  emptyText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 16,
  },
  cardWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Le carrousel déborde jusqu'aux bords de l'écran
    marginHorizontal: -SCREEN_HORIZONTAL_PADDING,
    overflow: 'hidden',
  },
  swipeZone: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselItem: {
    position: 'absolute',
  },
  cardShade: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: STAGE_CARD_RADIUS,
    backgroundColor: '#000',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  // Flèches à taille fixe, Play prend la place restante : la rangée tient
  // quelle que soit la largeur de l'écran.
  arrowButtonWrapper: {
    width: ARROW_BUTTON_SIZE,
  },
  playButtonWrapper: {
    flex: 1,
  },
  iconText: {
    ...theme.typography.headingSm,
    color: theme.colors.rouge[100],
  },
});
