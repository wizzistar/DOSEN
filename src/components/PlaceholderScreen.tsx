import { StatusBar } from 'expo-status-bar';
import { PanResponder, ScrollView, StyleSheet } from 'react-native';
import Text from 'react-native-ui-lib/text';
import View from 'react-native-ui-lib/view';

import { BootstrapIcon, BootstrapIconName } from './BootstrapIcon';
import { Screen } from './Screen';
import { useLanguage } from '../i18n/LanguageProvider';
import { useAppTheme } from '../theme/ThemeProvider';

type PlaceholderScreenProps = {
  iconName?: BootstrapIconName;
  onSwipeNext?: () => void;
  onSwipePrevious?: () => void;
  showHeader?: boolean;
  subtitle?: string;
  title?: string;
};

export function PlaceholderScreen({
  iconName = 'sparkle',
  onSwipeNext,
  onSwipePrevious,
  showHeader = true,
  subtitle,
  title,
}: PlaceholderScreenProps) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const screenTitle = title ?? t('tabs', 'hello');
  const isDark = resolvedTheme === 'dark';
  const previewBackground = isDark ? 'rgba(244,245,242,0.045)' : 'rgba(23,25,23,0.035)';
  const softAccent = isDark ? 'rgba(84,200,120,0.16)' : colors.primaryLight;
  const mutedLine = isDark ? 'rgba(244,245,242,0.1)' : 'rgba(23,25,23,0.08)';
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      const horizontalDistance = Math.abs(gestureState.dx);
      const verticalDistance = Math.abs(gestureState.dy);

      return Boolean((onSwipeNext || onSwipePrevious) && horizontalDistance > 28 && horizontalDistance > verticalDistance * 1.35);
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -48) {
        onSwipeNext?.();
        return;
      }

      if (gestureState.dx > 48) {
        onSwipePrevious?.();
      }
    },
    onPanResponderTerminationRequest: () => true,
  });

  return (
    <Screen
      contentBackgroundColor={colors.surface}
      headerTitle={screenTitle}
      includeTopSafeArea={showHeader}
      showHeader={showHeader}
    >
      <View style={styles.swipeSurface} {...panResponder.panHandlers}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.previewTop}>
              <View style={[styles.iconHalo, { backgroundColor: softAccent }]}>
                <View style={[styles.iconPlate, { backgroundColor: colors.primary }]}>
                  <BootstrapIcon color={colors.primaryText} name={iconName} size={26} />
                </View>
              </View>
              <View style={styles.previewTitleGroup}>
                <View style={[styles.previewTitleLine, { backgroundColor: mutedLine }]} />
                <View style={[styles.previewSubtitleLine, { backgroundColor: mutedLine }]} />
              </View>
            </View>
            <View style={styles.previewHeader}>
              <View style={[styles.previewDot, { backgroundColor: colors.primary }]} />
              <View style={[styles.previewLineStrong, { backgroundColor: mutedLine }]} />
            </View>
            <View style={styles.previewRows}>
              {[0, 1, 2].map((item) => (
                <View
                  key={item}
                  style={[
                    styles.previewRow,
                    {
                      backgroundColor: previewBackground,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.previewIcon, { backgroundColor: softAccent }]} />
                  <View style={styles.previewTextGroup}>
                    <View style={[styles.previewLine, { backgroundColor: mutedLine, width: item === 1 ? '68%' : '82%' }]} />
                    <View style={[styles.previewLine, { backgroundColor: mutedLine, opacity: 0.65, width: item === 2 ? '46%' : '56%' }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
      <StatusBar style={colors.statusBar} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 126,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  iconHalo: {
    alignItems: 'center',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  iconPlate: {
    alignItems: 'center',
    borderRadius: 20,
    height: 44,
    justifyContent: 'center',
    shadowColor: '#54C878',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    width: 44,
  },
  previewCard: {
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  previewDot: {
    borderRadius: 7,
    height: 14,
    width: 14,
  },
  previewHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  previewIcon: {
    borderRadius: 16,
    height: 44,
    width: 44,
  },
  previewLine: {
    borderRadius: 999,
    height: 8,
  },
  previewLineStrong: {
    borderRadius: 999,
    flex: 1,
    height: 10,
  },
  previewRow: {
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 14,
    minHeight: 72,
    padding: 14,
  },
  previewRows: {
    gap: 10,
  },
  previewSubtitleLine: {
    borderRadius: 999,
    height: 9,
    opacity: 0.62,
    width: '52%',
  },
  previewTextGroup: {
    flex: 1,
    gap: 9,
  },
  previewTitleGroup: {
    flex: 1,
    gap: 10,
  },
  previewTitleLine: {
    borderRadius: 999,
    height: 12,
    width: '74%',
  },
  previewTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
  },
  swipeSurface: {
    flex: 1,
  },
});
