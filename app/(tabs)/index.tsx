import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Image, PanResponder, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Screen } from '../../src/components/Screen';
import { useSelectedDate } from '../../src/features/calendar/SelectedDateContext';
import { useLanguage } from '../../src/i18n/LanguageProvider';
import { useAppTheme } from '../../src/theme/ThemeProvider';
import { getDesignScale } from '../../src/theme/layout';

const emptyMedicationDayImage = require('../../assets/figma/empty-medication-day.png');

export default function TodayScreen() {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const scale = getDesignScale(width);
  const { shiftSelectedDate } = useSelectedDate();
  const emptyTextColor = resolvedTheme === 'dark' ? 'rgba(244,245,242,0.42)' : 'rgba(0,0,0,0.42)';
  const fadeColors: [string, string] = resolvedTheme === 'dark'
    ? ['rgba(17,17,17,0)', colors.background]
    : ['rgba(255,255,255,0)', '#EBEBEB'];
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      const horizontalDistance = Math.abs(gestureState.dx);
      const verticalDistance = Math.abs(gestureState.dy);

      return horizontalDistance > 28 && horizontalDistance > verticalDistance * 1.35;
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -48) {
        shiftSelectedDate(1);
        return;
      }

      if (gestureState.dx > 48) {
        shiftSelectedDate(-1);
      }
    },
    onPanResponderTerminationRequest: () => true,
  });

  return (
    <Screen
      contentBackgroundColor={colors.background}
      includeTopSafeArea={false}
      showHeader={false}
    >
      <View style={styles.screen} {...panResponder.panHandlers}>
        <View style={[styles.emptyState, { marginTop: 142 * scale }]}>
          <Image source={emptyMedicationDayImage} style={[styles.emptyImage, { height: 161 * scale, width: 161 * scale }]} />
          <Text style={[styles.emptyText, { color: emptyTextColor, fontSize: 12 * scale, lineHeight: 15 * scale }]}>
            {t('today', 'emptyLineOne')}
          </Text>
          <Text style={[styles.emptyText, { color: emptyTextColor, fontSize: 12 * scale, lineHeight: 15 * scale }]}>
            {t('today', 'emptyLineTwo')}
          </Text>
        </View>
        <LinearGradient
          colors={fadeColors}
          pointerEvents="none"
          style={[styles.bottomFade, { height: 326 * scale }]}
        />
      </View>
      <StatusBar style={colors.statusBar} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bottomFade: {
    bottom: 0,
    height: 326,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  emptyImage: {
    height: 161,
    width: 161,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 142,
  },
  emptyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 12,
    textAlign: 'center',
  },
  screen: {
    flex: 1,
  },
});
