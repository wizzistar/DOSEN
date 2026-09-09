import { BlurView } from 'expo-blur';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BootstrapIcon, BootstrapIconName } from './BootstrapIcon';
import { useLanguage } from '../i18n/LanguageProvider';
import { translations } from '../i18n/translations';
import { useAppTheme } from '../theme/ThemeProvider';
import { getDesignScale } from '../theme/layout';

type AddActionSheetProps = {
  onClose: () => void;
  onMedicationPress?: () => void;
  visible: boolean;
};

type AddAction = {
  description: keyof typeof translations.en.addSheet;
  icon: BootstrapIconName;
  kind: 'course' | 'medication' | 'scan';
  title: keyof typeof translations.en.addSheet;
};

const actions: AddAction[] = [
  {
    description: 'courseDescription',
    icon: 'calendar',
    kind: 'course',
    title: 'courseTitle',
  },
  {
    description: 'medicationDescription',
    icon: 'medications',
    kind: 'medication',
    title: 'medicationTitle',
  },
  {
    description: 'scanDescription',
    icon: 'scan',
    kind: 'scan',
    title: 'scanTitle',
  },
];

const actionTopPositions = [492, 574, 656];

export function AddActionSheet({ onClose, onMedicationPress, visible }: AddActionSheetProps) {
  const { height, width } = useWindowDimensions();
  const [isMounted, setIsMounted] = useState(visible);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const scale = getDesignScale(width);
  const stageWidth = 402 * scale;
  const stageHeight = 874 * scale;
  const stageLeft = (width - stageWidth) / 2;
  const stageTop = Math.max(0, height - stageHeight);
  const plusFrame = {
    height: 90 * scale,
    left: stageLeft + 200 * scale,
    top: stageTop + 742 * scale,
    width: 90 * scale,
  };
  const overlayFragments = [
    { height: plusFrame.top, left: 0, top: 0, width },
    { height: plusFrame.height, left: 0, top: plusFrame.top, width: plusFrame.left },
    {
      height: plusFrame.height,
      left: plusFrame.left + plusFrame.width,
      top: plusFrame.top,
      width: width - plusFrame.left - plusFrame.width,
    },
    {
      height: height - plusFrame.top - plusFrame.height,
      left: 0,
      top: plusFrame.top + plusFrame.height,
      width,
    },
    { height: 14 * scale, left: plusFrame.left, top: plusFrame.top, width: 30 * scale },
    { height: 14 * scale, left: plusFrame.left + 60 * scale, top: plusFrame.top, width: 30 * scale },
    { height: 30 * scale, left: plusFrame.left, top: plusFrame.top, width: 14 * scale },
    { height: 30 * scale, left: plusFrame.left + 76 * scale, top: plusFrame.top, width: 14 * scale },
    { height: 14 * scale, left: plusFrame.left, top: plusFrame.top + 76 * scale, width: 30 * scale },
    { height: 14 * scale, left: plusFrame.left + 60 * scale, top: plusFrame.top + 76 * scale, width: 30 * scale },
    { height: 30 * scale, left: plusFrame.left, top: plusFrame.top + 60 * scale, width: 14 * scale },
    { height: 30 * scale, left: plusFrame.left + 76 * scale, top: plusFrame.top + 60 * scale, width: 14 * scale },
  ];
  const isDark = resolvedTheme === 'dark';
  const overlayColor = isDark ? 'rgba(0,0,0,0.58)' : 'rgba(223,223,223,0.67)';
  const textColor = isDark ? '#F4F5F2' : '#000000';
  const mutedTextColor = isDark ? 'rgba(244,245,242,0.58)' : 'rgba(0,0,0,0.56)';
  const cardColor = isDark ? '#1B1D1B' : '#FFFFFF';
  const cardBackColor = isDark ? 'rgba(244,245,242,0.08)' : 'rgba(255,255,255,0.42)';
  const iconBackground = isDark ? 'rgba(84,200,120,0.18)' : '#E2F4E9';

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      progress.setValue(0);
      Animated.timing(progress, {
        duration: 230,
        toValue: 1,
        useNativeDriver: true,
      }).start();
      return;
    }

    Animated.timing(progress, {
      duration: 190,
      toValue: 0,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        return;
      }

      setIsMounted(false);
      const pendingAction = pendingActionRef.current;
      pendingActionRef.current = null;
      pendingAction?.();
    });
  }, [progress, visible]);

  function requestClose(afterClose: (() => void) | null = null) {
    pendingActionRef.current = afterClose;
    onClose();
  }

  const actionAnimatedStyle = {
    opacity: progress,
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [16 * scale, 0],
        }),
      },
    ],
  };
  if (!isMounted) {
    return null;
  }

  return (
      <View pointerEvents="box-none" style={styles.overlayRoot}>
        {overlayFragments.map((fragment, index) => (
          <Pressable
            accessibilityLabel={t('addSheet', 'close')}
            key={index}
            onPress={() => requestClose()}
            style={[
              styles.dismissArea,
              {
                height: fragment.height,
                left: fragment.left,
                top: fragment.top,
                width: fragment.width,
              },
            ]}
          >
            <Animated.View style={[styles.overlay, { opacity: progress }]}>
              <BlurView
                intensity={8}
                pointerEvents="none"
                style={StyleSheet.absoluteFill}
                tint={isDark ? 'dark' : 'light'}
              />
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
            </Animated.View>
          </Pressable>
        ))}

        <View
          pointerEvents="box-none"
          style={[
            styles.stage,
            {
              height: stageHeight,
              left: stageLeft,
              top: stageTop,
              width: stageWidth,
            },
          ]}
        >
          {actions.map((action, index) => (
            <Animated.View
              key={action.kind}
              style={[
                styles.actionCardWrap,
                actionAnimatedStyle,
                {
                  height: 69 * scale,
                  left: 30 * scale,
                  top: actionTopPositions[index] * scale,
                  width: 345 * scale,
                },
              ]}
            >
              <View
                pointerEvents="none"
                style={[
                  styles.actionCardBack,
                  {
                    backgroundColor: cardBackColor,
                    borderBottomLeftRadius: 32 * scale,
                    borderBottomRightRadius: 15 * scale,
                    borderTopLeftRadius: 32 * scale,
                    borderTopRightRadius: 32 * scale,
                    height: 70 * scale,
                    top: 5 * scale,
                  },
                ]}
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => requestClose(action.kind === 'medication' ? onMedicationPress ?? null : null)}
                style={({ pressed }) => [
                  styles.actionCard,
                  {
                    backgroundColor: cardColor,
                    borderBottomLeftRadius: 32 * scale,
                    borderBottomRightRadius: 15 * scale,
                    borderTopLeftRadius: 32 * scale,
                    borderTopRightRadius: 32 * scale,
                    height: 70 * scale,
                    opacity: pressed ? 0.86 : 1,
                    paddingLeft: 9 * scale,
                    paddingRight: 19 * scale,
                    transform: [{ scale: pressed ? 0.985 : 1 }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconCircle,
                    {
                      backgroundColor: iconBackground,
                      borderRadius: 29 * scale,
                      height: 58 * scale,
                      width: 58 * scale,
                    },
                  ]}
                >
                  <BootstrapIcon color={colors.primary} name={action.icon} size={23 * scale} />
                </View>
                <View style={[styles.actionText, { left: 82 * scale }]}>
                  <Text
                    style={[
                      styles.actionTitle,
                      {
                        color: textColor,
                        fontSize: 15.5 * scale,
                        lineHeight: 19 * scale,
                      },
                    ]}
                  >
                    {t('addSheet', action.title)}
                  </Text>
                  <Text
                    style={[
                      styles.actionDescription,
                      {
                        color: mutedTextColor,
                        fontSize: 12 * scale,
                        lineHeight: 14.5 * scale,
                        marginTop: 4 * scale,
                      },
                    ]}
                  >
                    {t('addSheet', action.description)}
                  </Text>
                </View>
                <BootstrapIcon color={textColor} name="arrowRightShort" size={23 * scale} />
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  actionCard: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 0,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  actionCardBack: {
    left: 0,
    position: 'absolute',
    width: '100%',
  },
  actionCardWrap: {
    position: 'absolute',
  },
  actionDescription: {
    fontFamily: 'Inter_500Medium',
  },
  actionText: {
    position: 'absolute',
  },
  actionTitle: {
    fontFamily: 'Inter_700Bold',
  },
  dismissArea: {
    overflow: 'hidden',
    position: 'absolute',
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayRoot: {
    bottom: 0,
    left: 0,
    pointerEvents: 'box-none',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  overlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  stage: {
    position: 'absolute',
  },
});
