import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BootstrapIcon, BootstrapIconName } from '../src/components/BootstrapIcon';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { supportedLanguages } from '../src/i18n/translations';
import { getDesignScale } from '../src/theme/layout';
import { useAppTheme } from '../src/theme/ThemeProvider';
import { ThemeMode } from '../src/theme/theme';

const figmaWidth = 402;
const contentInset = 23;
const contentWidth = figmaWidth - contentInset * 2;

const themeOptions: Array<{
  icon: BootstrapIconName;
  labelKey: 'themeLightLabel' | 'themeDarkLabel' | 'themeSystemLabel';
  value: ThemeMode;
}> = [
  { icon: 'brightnessLow', labelKey: 'themeLightLabel', value: 'light' },
  { icon: 'moon', labelKey: 'themeDarkLabel', value: 'dark' },
  { icon: 'phone', labelKey: 'themeSystemLabel', value: 'system' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors, mode, resolvedTheme, setThemeMode } = useAppTheme();
  const { isLanguageSelected, language, t } = useLanguage();
  const scale = getDesignScale(width);
  const stageWidth = figmaWidth * scale;
  const stageLeft = Math.max(0, (width - stageWidth) / 2);
  const scaledContentInset = contentInset * scale;
  const scaledContentWidth = contentWidth * scale;
  const isDark = resolvedTheme === 'dark';
  const selectedLanguage = supportedLanguages.find((item) => item.code === language) ?? supportedLanguages[0];
  const languageSource = isLanguageSelected
    ? t('settings', 'languageManualPrefix')
    : t('settings', 'languageSystemPrefix');
  const pageBackground = isDark ? '#101211' : colors.headerNeutralBackground;
  const cardSurface = isDark ? '#1B1E1B' : colors.surface;
  const cardShadow = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.42)';
  const iconCircle = isDark ? 'rgba(84,200,120,0.12)' : colors.primaryLight;
  const optionIdleBackground = isDark ? 'rgba(244,245,242,0.055)' : '#F6F6F6';
  const optionSelectedBackground = isDark ? 'rgba(84,200,120,0.16)' : '#EBF6F1';
  const optionSelectedBorder = isDark ? 'rgba(84,200,120,0.32)' : 'rgba(20,174,92,0.22)';

  function handleBackPress() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  }

  return (
    <View style={[styles.root, { backgroundColor: pageBackground }]}>
      <StatusBar style={colors.statusBar} />
      <LinearGradient
        colors={
          isDark
            ? ['rgba(16,18,17,0)', 'rgba(20,22,21,0.92)']
            : ['rgba(255,255,255,0)', '#EBEBEB']
        }
        locations={[0.01841, 1]}
        pointerEvents="none"
        style={[styles.bottomFade, { height: 326 * scale, left: stageLeft, width: stageWidth }]}
      />
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={[styles.stage, { marginLeft: stageLeft, width: stageWidth }]}>
          <View style={[styles.header, { height: 39 * scale, marginTop: 16 * scale }]}>
            <Pressable
              accessibilityLabel={t('common', 'back')}
              accessibilityRole="button"
              hitSlop={12}
              onPress={handleBackPress}
              style={({ pressed }) => [
                styles.backButton,
                {
                  backgroundColor: isDark ? '#1B1E1B' : '#FFFFFF',
                  height: 39 * scale,
                  left: 23 * scale,
                  opacity: pressed ? 0.66 : 1,
                  width: 39 * scale,
                },
              ]}
            >
              <BootstrapIcon color={colors.text} name="back" size={17 * scale} />
            </Pressable>
            <Text
              numberOfLines={1}
              pointerEvents="none"
              style={[
                styles.title,
                {
                  color: colors.text,
                  fontSize: 28 * scale,
                  lineHeight: 34 * scale,
                },
              ]}
            >
              {t('routes', 'settings')}
            </Text>
          </View>

          <LayeredPressableCard
            backgroundColor={cardSurface}
            layerColor={cardShadow}
            onPress={() => router.push('/settings/language')}
            scale={scale}
            style={{
              height: 69 * scale,
              left: scaledContentInset,
              top: 96 * scale,
              width: scaledContentWidth,
            }}
          >
            <View
              style={[
                styles.languageIconCircle,
                {
                  backgroundColor: iconCircle,
                  height: 52 * scale,
                  left: 9 * scale,
                  top: 6 * scale,
                  width: 52 * scale,
                },
              ]}
            >
              <BootstrapIcon color={colors.text} name="globeAmericas" size={20.13 * scale} />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.cardTitle,
                {
                  color: colors.text,
                  fontSize: 16 * scale,
                  left: 75 * scale,
                  lineHeight: 19 * scale,
                  top: 13 * scale,
                },
              ]}
            >
              {t('settings', 'languageSection')}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.cardSubtitle,
                {
                  color: colors.mutedText,
                  fontSize: 13 * scale,
                  left: 75 * scale,
                  lineHeight: 16 * scale,
                  top: 34 * scale,
                  width: 190 * scale,
                },
              ]}
            >
              {languageSource} - {selectedLanguage.nativeName}
            </Text>
            <View style={[styles.languageArrow, { right: 16 * scale, top: 18 * scale }]}>
              <BootstrapIcon color={colors.mutedText} name="arrowRightShort" size={24 * scale} />
            </View>
          </LayeredPressableCard>

          <LayeredCard
            backgroundColor={cardSurface}
            layerColor={cardShadow}
            frontHeight={177 * scale}
            scale={scale}
            style={{
              height: 184 * scale,
              left: scaledContentInset,
              top: 181 * scale,
              width: scaledContentWidth,
            }}
          >
            <View
              style={[
                styles.themeHeaderIcon,
                {
                  backgroundColor: iconCircle,
                  height: 39 * scale,
                  left: 15 * scale,
                  top: 12 * scale,
                  width: 39 * scale,
                },
              ]}
            >
              <BootstrapIcon color={colors.text} name="brightnessLow" size={19 * scale} />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.cardTitle,
                {
                  color: colors.text,
                  fontSize: 16 * scale,
                  left: 64 * scale,
                  lineHeight: 19 * scale,
                  top: 22 * scale,
                },
              ]}
            >
              {t('settings', 'themeSection')}
            </Text>

            <View style={[styles.themeOptions, { left: 22 * scale, top: 61 * scale }]}>
              {themeOptions.map((option, index) => {
                const isSelected = mode === option.value;

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={isSelected ? { selected: true } : {}}
                    key={option.value}
                    onPress={() => setThemeMode(option.value)}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: isSelected ? optionSelectedBackground : optionIdleBackground,
                        borderColor: isSelected ? optionSelectedBorder : 'rgba(255,255,255,0.22)',
                        height: 100 * scale,
                        marginLeft: index === 0 ? 0 : 17 * scale,
                        width: index === 1 ? 92 * scale : 93 * scale,
                      },
                    ]}
                  >
                    <BootstrapIcon
                      color={isSelected ? colors.text : colors.text}
                      name={option.icon}
                      size={option.value === 'system' ? 25 * scale : 25 * scale}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.themeOptionText,
                        {
                          color: colors.text,
                          fontSize: 12 * scale,
                          lineHeight: 15 * scale,
                          marginTop: 11 * scale,
                        },
                      ]}
                    >
                      {t('settings', option.labelKey)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </LayeredCard>
        </View>
      </SafeAreaView>

    </View>
  );
}

type LayeredCardProps = {
  backgroundColor: string;
  children: React.ReactNode;
  frontHeight?: number;
  layerColor: string;
  scale: number;
  style: {
    height: number;
    left: number;
    top: number;
    width: number;
  };
};

function LayeredCard({ backgroundColor, children, frontHeight, layerColor, scale, style }: LayeredCardProps) {
  return (
    <View style={[styles.layeredCardFrame, style]}>
      <View
        style={[
          styles.cardBackLayer,
          {
            backgroundColor: layerColor,
            borderRadius: 32 * scale,
            bottom: 0,
            height: 64 * scale,
            width: style.width,
          },
        ]}
      />
      <View
        style={[
          styles.cardFrontLayer,
          {
            backgroundColor,
            borderBottomRightRadius: 15 * scale,
            borderRadius: 32 * scale,
            height: frontHeight ?? Math.min(style.height - 5 * scale, 191 * scale),
            width: style.width,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

type LayeredPressableCardProps = LayeredCardProps & {
  onPress: () => void;
};

function LayeredPressableCard({
  backgroundColor,
  children,
  layerColor,
  onPress,
  scale,
  style,
}: LayeredPressableCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.layeredCardFrame, style, { opacity: pressed ? 0.78 : 1 }]}
    >
      <View
        style={[
          styles.cardBackLayer,
          {
            backgroundColor: layerColor,
            borderRadius: 32 * scale,
            bottom: 0,
            height: 64 * scale,
            width: style.width,
          },
        ]}
      />
      <View
        style={[
          styles.cardFrontLayer,
          {
            backgroundColor,
            borderBottomRightRadius: 15 * scale,
            borderRadius: 32 * scale,
            height: 64 * scale,
            width: style.width,
          },
        ]}
      >
        {children}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    borderRadius: 999,
    elevation: 4,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    zIndex: 10,
  },
  cardBackLayer: {
    left: 0,
    position: 'absolute',
  },
  cardFrontLayer: {
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
  },
  cardSubtitle: {
    fontFamily: 'Inter_500Medium',
    letterSpacing: -0.1,
    position: 'absolute',
  },
  bottomFade: {
    bottom: 0,
    position: 'absolute',
  },
  cardTitle: {
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.25,
    position: 'absolute',
  },
  header: {
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  languageArrow: {
    position: 'absolute',
  },
  languageIconCircle: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    position: 'absolute',
  },
  layeredCardFrame: {
    position: 'absolute',
  },
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  stage: {
    flex: 1,
    position: 'relative',
  },
  themeHeaderIcon: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    position: 'absolute',
  },
  themeOption: {
    alignItems: 'center',
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
  },
  themeOptions: {
    flexDirection: 'row',
    position: 'absolute',
  },
  themeOptionText: {
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.12,
    textAlign: 'center',
  },
  title: {
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.85,
    paddingHorizontal: 78,
    textAlign: 'center',
  },
});
