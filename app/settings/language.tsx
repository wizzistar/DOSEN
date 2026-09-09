import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BootstrapIcon } from '../../src/components/BootstrapIcon';
import { useLanguage } from '../../src/i18n/LanguageProvider';
import { LanguageCode, supportedLanguages, translations } from '../../src/i18n/translations';
import { getDesignScale } from '../../src/theme/layout';
import { useAppTheme } from '../../src/theme/ThemeProvider';

const figmaWidth = 402;
const contentInset = 23;
const contentWidth = figmaWidth - contentInset * 2;

const languageFlags: Record<LanguageCode, string> = {
  ar: '🇸🇦',
  cs: '🇨🇿',
  da: '🇩🇰',
  de: '🇩🇪',
  el: '🇬🇷',
  en: '🇺🇸',
  es: '🇪🇸',
  fi: '🇫🇮',
  fr: '🇫🇷',
  id: '🇮🇩',
  it: '🇮🇹',
  ja: '🇯🇵',
  ko: '🇰🇷',
  nb: '🇳🇴',
  nl: '🇳🇱',
  pl: '🇵🇱',
  'pt-BR': '🇧🇷',
  ro: '🇷🇴',
  ru: '🇷🇺',
  sv: '🇸🇪',
  tr: '🇹🇷',
  uk: '🇺🇦',
  vi: '🇻🇳',
  'zh-Hans': '🇨🇳',
  'zh-Hant': '🇹🇼',
};

export default function LanguageSettingsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors, resolvedTheme } = useAppTheme();
  const {
    isLanguageSelected,
    language,
    setLanguage,
    setSystemLanguage,
    systemLanguage,
    t,
  } = useLanguage();
  const [query, setQuery] = useState('');
  const scale = getDesignScale(width);
  const stageWidth = figmaWidth * scale;
  const stageLeft = Math.max(0, (width - stageWidth) / 2);
  const scaledContentInset = contentInset * scale;
  const scaledContentWidth = contentWidth * scale;
  const isDark = resolvedTheme === 'dark';
  const pageBackground = isDark ? '#101211' : colors.headerNeutralBackground;
  const cardSurface = isDark ? '#1B1E1B' : colors.surface;
  const softSurface = isDark ? 'rgba(244,245,242,0.055)' : '#F6F6F6';
  const selectedSurface = isDark ? 'rgba(84,200,120,0.16)' : '#EBF6F1';
  const rowPressedBackground = isDark ? 'rgba(244,245,242,0.028)' : 'rgba(23,25,23,0.018)';
  const cardShadow = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.42)';
  const systemLanguageName =
    supportedLanguages.find((item) => item.code === systemLanguage)?.nativeName ?? systemLanguage;

  const filteredLanguages = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return supportedLanguages;
    }

    return supportedLanguages.filter((item) => {
      return [item.code, item.name, item.nativeName].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      );
    });
  }, [query]);

  function handleBackPress() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/settings');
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
                  left: scaledContentInset,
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
              {t('settings', 'languageSection')}
            </Text>
          </View>

          <View
            style={[
              styles.searchSection,
              {
                marginLeft: scaledContentInset,
                marginTop: 34 * scale,
                paddingBottom: 24 * scale,
                width: scaledContentWidth,
              },
            ]}
          >
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: cardSurface,
                  height: 52 * scale,
                },
              ]}
            >
              <BootstrapIcon color={colors.mutedText} name="search" size={19 * scale} />
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                onChangeText={setQuery}
                placeholder={t('settings', 'languageSearchPlaceholder')}
                placeholderTextColor={colors.mutedText}
                returnKeyType="search"
                style={[
                  styles.searchInput,
                  {
                    color: colors.text,
                    fontSize: 16 * scale,
                    lineHeight: 20 * scale,
                  },
                ]}
                value={query}
              />
            </View>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.content,
              {
                paddingBottom: 42 * scale,
                paddingTop: 0,
              },
            ]}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={Keyboard.dismiss}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.cardList, { marginLeft: scaledContentInset, width: scaledContentWidth }]}>
              <LanguageCard
                backgroundColor={cardSurface}
                layerColor={cardShadow}
                icon={
                  <View
                    style={[
                      styles.systemIcon,
                      {
                        backgroundColor: isLanguageSelected ? softSurface : selectedSurface,
                        height: 42 * scale,
                        width: 42 * scale,
                      },
                    ]}
                  >
                    <BootstrapIcon color={colors.text} name="phone" size={20 * scale} />
                  </View>
                }
                isSelected={!isLanguageSelected}
                onPress={setSystemLanguage}
                pressedBackground={rowPressedBackground}
                scale={scale}
                subtitle={`${t('settings', 'languageSystemDescription')} - ${systemLanguageName}`}
                title={t('settings', 'languageSystemOption')}
                width={scaledContentWidth}
              />

              {filteredLanguages.map((option) => {
                const isSelected = isLanguageSelected && option.code === language;
                const hasTranslation = option.code in translations;

                return (
                  <LanguageCard
                    backgroundColor={cardSurface}
                    flag={languageFlags[option.code]}
                    isSelected={isSelected}
                    key={option.code}
                    layerColor={cardShadow}
                    onPress={() => setLanguage(option.code)}
                    pressedBackground={rowPressedBackground}
                    scale={scale}
                    subtitle={hasTranslation ? option.name : t('settings', 'languageFallback')}
                    title={option.nativeName}
                    width={scaledContentWidth}
                  />
                );
              })}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}

type LanguageCardProps = {
  backgroundColor: string;
  flag?: string;
  icon?: React.ReactNode;
  isSelected: boolean;
  layerColor: string;
  onPress: () => void;
  pressedBackground: string;
  scale: number;
  subtitle: string;
  title: string;
  width: number;
};

function LanguageCard({
  backgroundColor,
  flag,
  icon,
  isSelected,
  layerColor,
  onPress,
  pressedBackground,
  scale,
  subtitle,
  title,
  width,
}: LanguageCardProps) {
  const { colors, resolvedTheme } = useAppTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Pressable accessibilityRole="button" accessibilityState={isSelected ? { selected: true } : {}} onPress={onPress}>
      {({ pressed }) => (
        <View style={[styles.languageCardFrame, { height: 73 * scale, width }]}>
          <View
            style={[
              styles.languageCardBack,
              {
                backgroundColor: layerColor,
                borderBottomRightRadius: 15 * scale,
                borderRadius: 32 * scale,
                height: 64 * scale,
                top: 5 * scale,
                width,
              },
            ]}
          />
          <View
            style={[
              styles.languageCardFront,
              {
                backgroundColor,
                borderBottomRightRadius: 15 * scale,
                borderRadius: 32 * scale,
                height: 64 * scale,
                paddingHorizontal: 14 * scale,
                width,
              },
            ]}
          >
            {icon ?? (
              <View
                style={[
                  styles.flagCircle,
                  {
                    backgroundColor: isDark ? 'rgba(244,245,242,0.055)' : '#F6F6F6',
                    height: 42 * scale,
                    width: 42 * scale,
                  },
                ]}
              >
                <Text style={[styles.flagText, { fontSize: 22 * scale, lineHeight: 28 * scale }]}>{flag}</Text>
              </View>
            )}
            <View style={[styles.languageTextBlock, { marginLeft: 12 * scale }]}>
              <Text
                numberOfLines={1}
                style={[
                  styles.languageTitle,
                  {
                    color: colors.text,
                    fontSize: 16 * scale,
                    lineHeight: 20 * scale,
                  },
                ]}
              >
                {title}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.languageSubtitle,
                  {
                    color: colors.mutedText,
                    fontSize: 12 * scale,
                    lineHeight: 16 * scale,
                  },
                ]}
              >
                {subtitle}
              </Text>
            </View>
            {isSelected ? (
              <View
                style={[
                  styles.checkCircle,
                  {
                    backgroundColor: colors.primary,
                    height: 24 * scale,
                    width: 24 * scale,
                  },
                ]}
              >
                <View style={[styles.checkIconOffset, { transform: [{ translateX: -0.5 * scale }] }]}>
                  <BootstrapIcon color={colors.primaryText} name="check" size={16 * scale} />
                </View>
              </View>
            ) : null}
            {pressed ? <View style={[styles.pressOverlay, { backgroundColor: pressedBackground }]} /> : null}
          </View>
        </View>
      )}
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
  bottomFade: {
    bottom: 0,
    position: 'absolute',
  },
  checkCircle: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    marginLeft: 10,
  },
  checkIconOffset: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    minHeight: '100%',
  },
  cardList: {
    gap: 4,
  },
  flagCircle: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
  },
  flagText: {
    textAlign: 'center',
  },
  header: {
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  languageCardBack: {
    left: 0,
    position: 'absolute',
  },
  languageCardFrame: {
    position: 'relative',
  },
  languageCardFront: {
    alignItems: 'center',
    flexDirection: 'row',
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
  },
  languageSubtitle: {
    fontFamily: 'Inter_500Medium',
    letterSpacing: -0.1,
  },
  languageTextBlock: {
    flex: 1,
  },
  languageTitle: {
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.25,
  },
  listCard: {
    borderBottomRightRadius: 15,
    borderRadius: 32,
    overflow: 'hidden',
  },
  root: {
    flex: 1,
  },
  pressOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
  },
  safeArea: {
    flex: 1,
  },
  searchBox: {
    alignItems: 'center',
    borderBottomRightRadius: 15,
    borderRadius: 26,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    padding: 0,
  },
  searchSection: {
    zIndex: 2,
  },
  stage: {
    flex: 1,
    position: 'relative',
  },
  systemIcon: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.85,
    paddingHorizontal: 78,
    textAlign: 'center',
  },
});
