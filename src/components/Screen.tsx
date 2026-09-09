import { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader, HeaderDivider } from './AppHeader';
import { useAppTheme } from '../theme/ThemeProvider';

type ScreenProps = PropsWithChildren<{
  contentBackgroundColor?: string;
  headerAccessory?: ReactNode;
  headerTitle?: string;
  includeTopSafeArea?: boolean;
  onBackPress?: () => void;
  showBackButton?: boolean;
  showHeader?: boolean;
  showSettingsButton?: boolean;
}>;

export function Screen({
  children,
  contentBackgroundColor,
  headerAccessory,
  headerTitle,
  includeTopSafeArea,
  onBackPress,
  showBackButton = false,
  showHeader = true,
  showSettingsButton = true,
}: ScreenProps) {
  const { colors } = useAppTheme();
  const shouldIncludeTopSafeArea = includeTopSafeArea ?? !showHeader;
  const screenContentBackground = contentBackgroundColor ?? colors.surface;
  const safeAreaEdges = shouldIncludeTopSafeArea
    ? (['top', 'right', 'bottom', 'left'] as const)
    : (['right', 'bottom', 'left'] as const);

  return (
    <View style={[styles.background, { backgroundColor: colors.background }]}>
      {showHeader ? (
        <>
          <AppHeader
            headerAccessory={headerAccessory}
            onBackPress={onBackPress}
            showBackButton={showBackButton}
            showSettingsButton={showSettingsButton}
            title={headerTitle}
          />
          <HeaderDivider backgroundColor={screenContentBackground} showGlow={false} variant="neutral" />
        </>
      ) : null}
      <View style={[styles.contentSurface, { backgroundColor: screenContentBackground }]}>
        <SafeAreaView edges={safeAreaEdges} style={styles.safeArea}>
          {children}
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    overflow: 'hidden',
  },
  contentSurface: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
});
