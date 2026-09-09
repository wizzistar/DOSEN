import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, useRouter } from 'expo-router';
import { ComponentProps, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { AddActionSheet } from '../../src/components/AddActionSheet';
import { AppHeader, HeaderDivider } from '../../src/components/AppHeader';
import { SelectedDateProvider, startOfCalendarDay } from '../../src/features/calendar/SelectedDateContext';
import { useLanguage } from '../../src/i18n/LanguageProvider';
import { useAppTheme } from '../../src/theme/ThemeProvider';
import { getDesignScale } from '../../src/theme/layout';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
type TabRoute = TabBarProps['state']['routes'][number];
type AppTabBarProps = TabBarProps & {
  isAddMenuOpen: boolean;
  onAddPress: () => void;
  onActiveRouteChange: (routeName: string) => void;
};

type TabButtonProps = {
  accessibilityLabel?: string;
  inactiveColor: string;
  indicatorColor: string;
  isAdd?: boolean;
  isAddMenuOpen?: boolean;
  isFocused: boolean;
  label: string;
  onPress: () => void;
  primaryTextColor: string;
  scale: number;
  shadowColor: string;
  tabName: string;
  x: number;
};

const calendarMarks = {
  '2026-09-05': { color: '#EC6060' },
  '2026-09-06': { color: '#2AB66A' },
  '2026-09-07': {},
  '2026-09-09': { color: '#E4C252' },
  '2026-09-10': { color: 'rgba(0,0,0,0.16)' },
  '2026-09-11': { color: 'rgba(0,0,0,0.16)' },
};

const visibleTabNames = ['index', 'courses', 'add', 'medications'];

function getSelectedDateSubtitle(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  }).format(date);
}

function TabBarBootstrapIcon({ color, name, size }: { color: string; name: string; size: number }) {
  if (name === 'add') {
    return (
      <Svg fill="none" height={size} viewBox="0 0 31 31" width={size}>
        <Path
          clipRule="evenodd"
          d="M15.5 0C15.8426 0 16.1711 0.136086 16.4133 0.378321C16.6556 0.620555 16.7917 0.949095 16.7917 1.29167V14.2083H29.7083C30.0509 14.2083 30.3794 14.3444 30.6217 14.5867C30.8639 14.8289 31 15.1574 31 15.5C31 15.8426 30.8639 16.1711 30.6217 16.4133C30.3794 16.6556 30.0509 16.7917 29.7083 16.7917H16.7917V29.7083C16.7917 30.0509 16.6556 30.3794 16.4133 30.6217C16.1711 30.8639 15.8426 31 15.5 31C15.1574 31 14.8289 30.8639 14.5867 30.6217C14.3444 30.3794 14.2083 30.0509 14.2083 29.7083V16.7917H1.29167C0.949095 16.7917 0.620555 16.6556 0.378321 16.4133C0.136086 16.1711 0 15.8426 0 15.5C0 15.1574 0.136086 14.8289 0.378321 14.5867C0.620555 14.3444 0.949095 14.2083 1.29167 14.2083H14.2083V1.29167C14.2083 0.949095 14.3444 0.620555 14.5867 0.378321C14.8289 0.136086 15.1574 0 15.5 0Z"
          fill={color}
          fillRule="evenodd"
        />
      </Svg>
    );
  }

  return (
    <Svg fill="none" height={size} viewBox="0 0 55 55" width={size}>
      {name === 'index' ? (
        <G transform="translate(15 16)">
          <Path
            d="M14.2254 0.50946C13.9003 0.183253 13.4596 0 13 0C12.5404 0 12.0997 0.183253 11.7746 0.50946L0.25414 12.0738C0.173568 12.1547 0.109654 12.2507 0.0660489 12.3564C0.0224434 12.4621 0 12.5753 0 12.6897C0 12.8041 0.0224434 12.9174 0.0660489 13.0231C0.109654 13.1288 0.173568 13.2248 0.25414 13.3057C0.416863 13.4691 0.637563 13.5609 0.867688 13.5609C0.981635 13.5609 1.09447 13.5383 1.19974 13.4945C1.30501 13.4508 1.40066 13.3866 1.48124 13.3057L2.60088 12.1799V21.3899C2.60088 22.0822 2.87478 22.746 3.36233 23.2355C3.84989 23.725 4.51115 24 5.20066 24H20.7993C21.4888 24 22.1501 23.725 22.6377 23.2355C23.1252 22.746 23.3991 22.0822 23.3991 21.3899V12.1799L24.5188 13.3057C24.6815 13.4691 24.9022 13.5609 25.1323 13.5609C25.3624 13.5609 25.5831 13.4691 25.7459 13.3057C25.9086 13.1423 26 12.9208 26 12.6897C26 12.4587 25.9086 12.2371 25.7459 12.0738L21.6659 7.97945V2.2495C21.6659 2.01876 21.5746 1.79746 21.4121 1.6343C21.2496 1.47114 21.0292 1.37948 20.7993 1.37948H19.0662C18.8363 1.37948 18.6159 1.47114 18.4534 1.6343C18.2909 1.79746 18.1996 2.01876 18.1996 2.2495V4.49937L14.2254 0.50946ZM21.6659 10.4399V21.3899C21.6659 21.6207 21.5746 21.842 21.4121 22.0051C21.2496 22.1683 21.0292 22.26 20.7993 22.26H5.20066C4.97082 22.26 4.7504 22.1683 4.58788 22.0051C4.42536 21.842 4.33406 21.6207 4.33406 21.3899V10.4399L13 1.73967L21.6659 10.4399Z"
            fill={color}
          />
        </G>
      ) : null}
      {name === 'courses' ? (
        <>
          <G transform="translate(23 26)">
            <Path
              d="M0.75 0C0.551088 0 0.360322 0.0842856 0.21967 0.234315C0.0790178 0.384344 0 0.587827 0 0.8C0 1.01217 0.0790178 1.21566 0.21967 1.36569C0.360322 1.51571 0.551088 1.6 0.75 1.6H8.25C8.44891 1.6 8.63968 1.51571 8.78033 1.36569C8.92098 1.21566 9 1.01217 9 0.8C9 0.587827 8.92098 0.384344 8.78033 0.234315C8.63968 0.0842856 8.44891 0 8.25 0H0.75ZM0 4C0 3.78783 0.0790178 3.58434 0.21967 3.43431C0.360322 3.28428 0.551088 3.2 0.75 3.2H8.25C8.44891 3.2 8.63968 3.28428 8.78033 3.43431C8.92098 3.58434 9 3.78783 9 4C9 4.21217 8.92098 4.41566 8.78033 4.56569C8.63968 4.71572 8.44891 4.8 8.25 4.8H0.75C0.551088 4.8 0.360322 4.71572 0.21967 4.56569C0.0790178 4.41566 0 4.21217 0 4ZM0 7.2C0 6.98783 0.0790178 6.78434 0.21967 6.63431C0.360322 6.48428 0.551088 6.4 0.75 6.4H3.75C3.94891 6.4 4.13968 6.48428 4.28033 6.63431C4.42098 6.78434 4.5 6.98783 4.5 7.2C4.5 7.41217 4.42098 7.61566 4.28033 7.76569C4.13968 7.91572 3.94891 8 3.75 8H0.75C0.551088 8 0.360322 7.91572 0.21967 7.76569C0.0790178 7.61566 0 7.41217 0 7.2Z"
              fill={color}
            />
          </G>
          <G transform="translate(18 15)">
            <Path
              d="M11.875 0H3.16667C2.32681 0 1.52136 0.32924 0.927495 0.915291C0.33363 1.50134 0 2.2962 0 3.125V21.875C0 22.7038 0.33363 23.4987 0.927495 24.0847C1.52136 24.6708 2.32681 25 3.16667 25H15.8333C16.6732 25 17.4786 24.6708 18.0725 24.0847C18.6664 23.4987 19 22.7038 19 21.875V7.03125L11.875 0ZM11.875 1.5625V4.6875C11.875 5.3091 12.1252 5.90524 12.5706 6.34478C13.016 6.78432 13.6201 7.03125 14.25 7.03125H17.4167V21.875C17.4167 22.2894 17.2499 22.6868 16.9529 22.9799C16.656 23.2729 16.2533 23.4375 15.8333 23.4375H3.16667C2.74674 23.4375 2.34401 23.2729 2.04708 22.9799C1.75015 22.6868 1.58333 22.2894 1.58333 21.875V3.125C1.58333 2.7106 1.75015 2.31317 2.04708 2.02015C2.34401 1.72712 2.74674 1.5625 3.16667 1.5625H11.875Z"
              fill={color}
            />
          </G>
        </>
      ) : null}
      {name === 'medications' ? (
        <Path
          d="M16.9431 28.6749L28.6734 16.9433C29.2895 16.3272 30.021 15.8385 30.8259 15.505C31.6309 15.1716 32.4937 15 33.365 15C34.2364 15 35.0991 15.1716 35.9041 15.505C36.7091 15.8385 37.4406 16.3272 38.0567 16.9433C38.6728 17.5594 39.1615 18.2908 39.4949 19.0957C39.8284 19.9007 40 20.7635 40 21.6347C40 22.506 39.8284 23.3688 39.4949 24.1738C39.1615 24.9787 38.6728 25.7101 38.0567 26.3262L26.3297 38.0545C25.7138 38.6709 24.9825 39.16 24.1776 39.4938C23.3727 39.8276 22.5099 39.9996 21.6385 40C20.7671 40.0004 19.9042 39.8291 19.0989 39.496C18.2937 39.1629 17.562 38.6745 16.9456 38.0586C16.3291 37.4428 15.84 36.7115 15.5062 35.9066C15.1724 35.1017 15.0004 34.239 15 33.3676C14.9996 32.4962 15.1709 31.6333 15.504 30.8281C15.8371 30.023 16.3272 29.2913 16.9431 28.6749ZM32.0837 29.9537L36.8823 25.1552C37.3505 24.6945 37.7228 24.1456 37.9778 23.5403C38.2329 22.9349 38.3655 22.2851 38.3681 21.6283C38.3707 20.9714 38.2432 20.3205 37.993 19.7132C37.7428 19.1059 37.3748 18.5541 36.9102 18.0896C36.4457 17.6252 35.8938 17.2574 35.2864 17.0073C34.679 16.7573 34.0281 16.6299 33.3712 16.6327C32.7143 16.6354 32.0645 16.7682 31.4592 17.0234C30.8539 17.2785 30.3051 17.651 29.8444 18.1192L25.0458 22.9177L32.0837 29.9537Z"
          fill={color}
        />
      ) : null}
    </Svg>
  );
}

function TabButton({
  accessibilityLabel,
  inactiveColor,
  indicatorColor,
  isAdd = false,
  isAddMenuOpen = false,
  isFocused,
  label,
  onPress,
  primaryTextColor,
  scale,
  shadowColor,
  tabName,
  x,
}: TabButtonProps) {
  const progress = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const addOpenProgress = useRef(new Animated.Value(isAddMenuOpen ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
      toValue: isFocused ? 1 : 0,
      useNativeDriver: false,
    }).start();
  }, [isFocused, progress]);

  useEffect(() => {
    if (!isAdd) {
      return;
    }

    Animated.timing(addOpenProgress, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
      toValue: isAddMenuOpen ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [addOpenProgress, isAdd, isAddMenuOpen]);

  const pressScale = 1;
  const dotScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
  const size = (isAdd ? 90 : 55) * scale;
  const top = (isAdd ? 742 : 771) * scale;
  const left = x * scale;
  const iconSize = (isAdd ? 31 : 55) * scale;
  const tabCircleBackground = isFocused ? '#FFFFFF' : '#E8E8E8';
  const tabCircleBorder = isFocused ? 'transparent' : 'rgba(255,255,255,0.65)';
  const labelOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const labelScale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const addIconRotate = addOpenProgress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });

  return (
    <Animated.View
      style={[
        styles.figmaTabItem,
        isAdd && styles.addTabItem,
        {
          height: isAdd ? 100 * scale : 71 * scale,
          left,
          top,
          width: size,
          transform: [{ scale: pressScale }],
        },
      ]}
    >
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        hitSlop={isAdd ? { bottom: 18, left: 18, right: 18, top: 18 } : 10}
        onPress={onPress}
        style={[
          styles.figmaTabHitArea,
          !isAdd && styles.figmaTabCircle,
          {
            backgroundColor: isAdd ? 'transparent' : tabCircleBackground,
            borderColor: isAdd ? 'transparent' : tabCircleBorder,
            borderRadius: (isAdd ? 45 : 27.5) * scale,
            height: size,
            width: size,
          },
        ]}
      >
        {isAdd ? (
          <LinearGradient
            colors={['#14AE5C', '#1BBB66']}
            end={{ x: 0.85, y: 0.88 }}
            start={{ x: 0, y: 0 }}
            style={[
              styles.addGradient,
              {
                borderRadius: 45 * scale,
                height: size,
                shadowColor,
                width: size,
              },
            ]}
          >
            <Animated.View style={{ transform: [{ rotate: addIconRotate }] }}>
              <TabBarBootstrapIcon color={primaryTextColor} name={tabName} size={iconSize} />
            </Animated.View>
          </LinearGradient>
        ) : (
          <TabBarBootstrapIcon color={inactiveColor} name={tabName} size={iconSize} />
        )}
      </Pressable>
      {!isAdd ? (
        <View style={[styles.figmaTabFooter, { height: 11 * scale, top: 60 * scale }]}>
          <Animated.Text
            style={[
              styles.tabLabel,
              {
                color: inactiveColor,
                fontSize: 9 * scale,
                opacity: labelOpacity,
                transform: [{ scale: labelScale }],
              },
            ]}
          >
            {label}
          </Animated.Text>
          <Animated.View
            style={[
              styles.activeDot,
              {
                backgroundColor: indicatorColor,
                borderRadius: 32 * scale,
                height: 4 * scale,
                opacity: progress,
                transform: [{ translateY: 1.5 * scale }, { scaleX: dotScale }],
                width: 31 * scale,
              },
            ]}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}

function AppTabBar({ state, descriptors, navigation, isAddMenuOpen, onAddPress, onActiveRouteChange }: AppTabBarProps) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const scale = getDesignScale(width);
  const isDark = resolvedTheme === 'dark';
  const activeRouteName = state.routes[state.index]?.name ?? 'index';
  const fadeColors: [string, string, string] = isDark
    ? ['rgba(17,17,17,0)', 'rgba(17,17,17,0.78)', 'rgba(17,17,17,1)']
    : ['rgba(255,255,255,0)', 'rgba(235,235,235,0.82)', '#EBEBEB'];
  const inactiveColor = isDark ? '#F4F5F2' : '#000000';
  const stageWidth = 402 * scale;
  const stageLeft = (width - stageWidth) / 2;
  const tabBarBackdropStyle = {
    height: 326 * scale,
    left: stageLeft,
    width: stageWidth,
  };
  const visibleRoutes = state.routes.filter((route) => visibleTabNames.includes(route.name));
  const tabPositions: Record<string, number> = {
    index: 28,
    courses: 114,
    add: 200,
    medications: 321,
  };

  useEffect(() => {
    onActiveRouteChange(activeRouteName);
  }, [activeRouteName, onActiveRouteChange]);

  function renderTab(route: TabRoute, isAdd = false) {
    const routeIndex = state.routes.findIndex((item) => item.key === route.key);
    const isFocused = state.index === routeIndex;
    const options = descriptors[route.key]?.options;
    const label = route.name === 'courses'
      ? t('routes', 'courses')
      : route.name === 'medications'
        ? t('routes', 'medications')
        : route.name === 'index'
          ? t('routes', 'today')
          : '';

    function handlePress() {
      if (isAdd) {
        onAddPress();
        return;
      }

      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        onActiveRouteChange(route.name);
        navigation.navigate(route.name, route.params);
      }
    }

    return (
      <TabButton
        key={route.key}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        inactiveColor={inactiveColor}
        indicatorColor={isDark ? '#F4F5F2' : '#000000'}
        isAdd={isAdd}
        isAddMenuOpen={isAddMenuOpen}
        isFocused={isFocused}
        label={label}
        onPress={handlePress}
        primaryTextColor={colors.primaryText}
        scale={scale}
        shadowColor={colors.darkGreen}
        tabName={route.name}
        x={tabPositions[route.name] ?? 28}
      />
    );
  }

  return (
    <View pointerEvents="box-none" style={[styles.tabBarPosition, { height: 326 * scale }]}>
      <LinearGradient
        colors={fadeColors}
        pointerEvents="none"
        style={[styles.tabBarBackdrop, tabBarBackdropStyle]}
      />
      <View
        pointerEvents="box-none"
        style={[
          styles.tabStage,
          {
            height: 874 * scale,
            left: stageLeft,
            width: stageWidth,
          },
        ]}
      >
        {visibleRoutes.map((route) => renderTab(route, route.name === 'add'))}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { locale, t } = useLanguage();
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
  const [activeTabName, setActiveTabName] = useState('index');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => startOfCalendarDay(new Date()));
  const isTodayTab = activeTabName === 'index';
  const headerTitle = isTodayTab
    ? t('today', 'greetingMorning')
    : activeTabName === 'courses'
      ? t('routes', 'courses')
      : activeTabName === 'medications'
        ? t('routes', 'medications')
      : t('routes', 'add');

  useEffect(() => {
    router.prefetch('/medications/new');
  }, [router]);

  return (
    <SelectedDateProvider selectedDate={selectedCalendarDate} setSelectedDate={setSelectedCalendarDate}>
      <View style={[styles.layout, { backgroundColor: colors.background }]}>
        <AppHeader
          calendarMarks={calendarMarks}
          calendarSelectedDate={selectedCalendarDate}
          headerSubtitle={isTodayTab ? getSelectedDateSubtitle(selectedCalendarDate, locale) : undefined}
          onCalendarDateChange={setSelectedCalendarDate}
          showCalendar={isTodayTab}
          title={headerTitle}
        />
        {!isTodayTab ? <HeaderDivider variant="neutral" /> : null}
        <Tabs
          tabBar={(props) => (
            <AppTabBar
              {...props}
              isAddMenuOpen={isAddSheetVisible}
              onActiveRouteChange={setActiveTabName}
              onAddPress={() => setIsAddSheetVisible((current) => !current)}
            />
          )}
          screenOptions={{
            headerShown: false,
            lazy: false,
            sceneStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Tabs.Screen name="index" options={{ title: 'Today' }} />
          <Tabs.Screen name="courses" options={{ title: 'Courses' }} />
          <Tabs.Screen name="add" options={{ title: 'Add' }} />
          <Tabs.Screen name="medications" options={{ title: 'Medications' }} />
        </Tabs>
        <AddActionSheet
          onClose={() => setIsAddSheetVisible(false)}
          onMedicationPress={() => router.push('/medications/new')}
          visible={isAddSheetVisible}
        />
      </View>
    </SelectedDateProvider>
  );
}

const styles = StyleSheet.create({
  layout: {
    flex: 1,
  },
  tabBarPosition: {
    bottom: 0,
    height: 326,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  tabBarBackdrop: {
    bottom: 0,
    height: 326,
    left: 0,
    position: 'absolute',
    width: 402,
  },
  tabStage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  figmaTabItem: {
    alignItems: 'center',
    position: 'absolute',
  },
  addTabItem: {
    elevation: 20,
    zIndex: 20,
  },
  figmaTabHitArea: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaTabCircle: {
    borderWidth: 1,
  },
  addGradient: {
    alignItems: 'center',
    borderRadius: 45,
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.31,
    shadowRadius: 9,
  },
  activeDot: {
    borderRadius: 32,
    height: 4,
    position: 'absolute',
    width: 31,
  },
  figmaTabFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  tabLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 9,
    letterSpacing: -0.1,
    position: 'absolute',
  },
});
