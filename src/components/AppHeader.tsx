import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BootstrapIcon } from './BootstrapIcon';
import { CalendarMarkedDates, HeaderCalendar } from './HeaderCalendar';
import { useLanguage } from '../i18n/LanguageProvider';
import { useAppTheme } from '../theme/ThemeProvider';
import { getDesignScale } from '../theme/layout';

type AppHeaderProps = {
  calendarMarks?: CalendarMarkedDates;
  calendarSelectedDate?: Date;
  headerAccessory?: ReactNode;
  headerSubtitle?: string;
  onBackPress?: () => void;
  onCalendarDateChange?: (date: Date) => void;
  showBackButton?: boolean;
  showCalendar?: boolean;
  showSettingsButton?: boolean;
  title?: string;
};

export function AppHeader({
  calendarMarks,
  calendarSelectedDate,
  headerAccessory,
  headerSubtitle,
  onBackPress,
  onCalendarDateChange,
  showBackButton = false,
  showCalendar = false,
  showSettingsButton = true,
  title = 'DOSEN',
}: AppHeaderProps) {
  const router = useRouter();
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const scale = getDesignScale(width);
  const isDark = resolvedTheme === 'dark';
  const headerBackground = showCalendar ? colors.headerBackground : colors.headerNeutralBackground;
  const buttonBackground = isDark ? 'rgba(244,245,242,0.08)' : showCalendar ? '#FFFFFF' : 'rgba(23,25,23,0.045)';
  const calendarIconButtonStyle = showCalendar
    ? {
        borderRadius: 20 * scale,
        height: 39 * scale,
        width: 39 * scale,
      }
    : null;

  function handleBackPress() {
    if (onBackPress) {
      onBackPress();
      return;
    }

    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: headerBackground }]}
    >
      <View style={styles.headerSurface}>
        <View
          style={[
            styles.container,
            showCalendar && {
              paddingBottom: 0,
              paddingHorizontal: 23 * scale,
              paddingTop: 19 * scale,
            },
          ]}
        >
          <View style={styles.leftSide}>
            {showBackButton ? (
              <Pressable
                accessibilityLabel={t('common', 'back')}
                accessibilityRole="button"
                hitSlop={10}
                onPress={handleBackPress}
                style={({ pressed }) => [
                  styles.iconButton,
                  {
                    backgroundColor: buttonBackground,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <BootstrapIcon color={colors.text} name="back" size={24} />
              </Pressable>
            ) : null}
            <View>
              <Text
                style={[
                  styles.logo,
                  showCalendar && {
                    fontSize: 28 * scale,
                    letterSpacing: -0.85 * scale,
                  },
                  { color: colors.text },
                ]}
              >
                {title}
              </Text>
              {showCalendar && headerSubtitle ? (
                <Text
                  style={[
                    styles.subtitle,
                    {
                      color: colors.mutedText,
                      fontSize: 16 * scale,
                      marginTop: 2 * scale,
                    },
                  ]}
                >
                  {headerSubtitle}
                </Text>
              ) : null}
            </View>
          </View>
          {showSettingsButton ? (
            <View style={styles.rightButtons}>
              {showCalendar ? (
                <Pressable
                  accessibilityLabel={t('common', 'timer')}
                  accessibilityRole="button"
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.figmaIconButton,
                    calendarIconButtonStyle,
                    {
                      backgroundColor: buttonBackground,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <BootstrapIcon color={colors.text} name="clock" size={18 * scale} />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityLabel={t('common', 'settings')}
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => router.push('/settings')}
                style={({ pressed }) => [
                  showCalendar ? styles.figmaIconButton : styles.iconButton,
                  calendarIconButtonStyle,
                  {
                    backgroundColor: buttonBackground,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <BootstrapIcon color={colors.text} name="settings" size={showCalendar ? 18 * scale : 23} />
              </Pressable>
            </View>
          ) : (
            <View style={styles.iconButtonSpacer} />
          )}
        </View>
        {headerAccessory ? <View style={styles.headerAccessory}>{headerAccessory}</View> : null}
        {showCalendar ? (
          <HeaderCalendar
            markedDates={calendarMarks}
            onSelectedDateChange={onCalendarDateChange}
            selectedDate={calendarSelectedDate}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

type HeaderDividerProps = {
  backgroundColor?: string;
  showGlow?: boolean;
  variant?: 'accent' | 'neutral';
};

export function HeaderDivider({ backgroundColor, showGlow = true, variant = 'accent' }: HeaderDividerProps) {
  const { colors, resolvedTheme } = useAppTheme();
  const isDark = resolvedTheme === 'dark';
  const isAccent = variant === 'accent';
  const dividerLineColors: [string, string, string, string] = isAccent
    ? [
        'rgba(84,200,120,0)',
        'rgba(84,200,120,0.56)',
        'rgba(84,200,120,0.56)',
        'rgba(84,200,120,0)',
      ]
    : isDark
      ? ['rgba(244,245,242,0)', 'rgba(244,245,242,0.13)', 'rgba(244,245,242,0.13)', 'rgba(244,245,242,0)']
      : ['rgba(23,25,23,0)', 'rgba(23,25,23,0.1)', 'rgba(23,25,23,0.1)', 'rgba(23,25,23,0)'];
  const dividerGlowColors: [string, string, string] = isAccent
    ? isDark
      ? ['rgba(84,200,120,0.12)', 'rgba(84,200,120,0.035)', 'rgba(84,200,120,0)']
      : ['rgba(84,200,120,0.1)', 'rgba(84,200,120,0.028)', 'rgba(84,200,120,0)']
    : isDark
      ? ['rgba(244,245,242,0.05)', 'rgba(244,245,242,0.015)', 'rgba(244,245,242,0)']
      : ['rgba(23,25,23,0.035)', 'rgba(23,25,23,0.01)', 'rgba(23,25,23,0)'];

  return (
    <View style={[styles.dividerWrap, { backgroundColor: backgroundColor ?? colors.background }]}>
      {showGlow ? <LinearGradient colors={dividerGlowColors} pointerEvents="none" style={styles.dividerGlow} /> : null}
      <LinearGradient
        colors={dividerLineColors}
        end={{ x: 1, y: 0 }}
        pointerEvents="none"
        start={{ x: 0, y: 0 }}
        style={[styles.dividerLine, isAccent ? styles.accentDividerLine : styles.neutralDividerLine]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  todayContainer: {
    paddingBottom: 0,
    paddingHorizontal: 23,
    paddingTop: 19,
  },
  logo: {
    fontFamily: 'Inter_700Bold',
    fontSize: 26,
    letterSpacing: -0.95,
  },
  todayLogo: {
    fontSize: 28,
    letterSpacing: -0.85,
  },
  subtitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    letterSpacing: -0.15,
    marginTop: 2,
  },
  leftSide: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  headerSurface: {
    overflow: 'hidden',
  },
  headerAccessory: {
    paddingBottom: 16,
    paddingLeft: 84,
    paddingRight: 24,
  },
  safeArea: {
    borderBottomWidth: 0,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  iconButtonSpacer: {
    height: 48,
    width: 48,
  },
  figmaIconButton: {
    alignItems: 'center',
    borderRadius: 20,
    height: 39,
    justifyContent: 'center',
    width: 39,
  },
  rightButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  dividerWrap: {
    height: 0,
    overflow: 'visible',
    zIndex: 10,
  },
  dividerGlow: {
    height: 28,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  accentDividerLine: {
    height: 2,
  },
  dividerLine: {
    left: 0,
    opacity: 0.95,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  neutralDividerLine: {
    height: 1,
  },
});
