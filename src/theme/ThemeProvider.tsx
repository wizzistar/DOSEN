import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';
import { Appearance, ColorSchemeName, View } from 'react-native';

import { appThemes, ResolvedTheme, THEME_STORAGE_KEY, ThemeMode } from './theme';

type AppThemeColors = (typeof appThemes)[ResolvedTheme];

type AppThemeContextValue = {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  systemScheme: ResolvedTheme;
  colors: AppThemeColors;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
};

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

function resolveSystemScheme(colorScheme: ColorSchemeName | null | undefined): ResolvedTheme {
  return colorScheme === 'dark' ? 'dark' : 'light';
}

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);
  const [systemScheme, setSystemScheme] = useState<ResolvedTheme>(
    resolveSystemScheme(Appearance.getColorScheme()),
  );

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((storedMode) => {
        if (isMounted && isThemeMode(storedMode)) {
          setMode(storedMode);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsReady(true);
        }
      });

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(resolveSystemScheme(colorScheme));
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }, [mode]);

  async function setThemeMode(nextMode: ThemeMode) {
    setMode(nextMode);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode);
  }

  const resolvedTheme = mode === 'system' ? systemScheme : mode;
  const colors = appThemes[resolvedTheme];

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  if (!isReady) {
    return <View style={{ backgroundColor: appThemes[systemScheme].background, flex: 1 }} />;
  }

  return (
    <AppThemeContext.Provider
      value={{
        mode,
        resolvedTheme,
        systemScheme,
        colors,
        setThemeMode,
      }}
    >
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(AppThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }

  return context;
}
