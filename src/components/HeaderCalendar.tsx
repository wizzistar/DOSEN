import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageProvider';
import { useAppTheme } from '../theme/ThemeProvider';
import { getDesignScale } from '../theme/layout';

export type CalendarMark = {
  color?: string;
};

export type CalendarMarkedDates = Record<string, CalendarMark>;

type CalendarDay = {
  date: Date;
  inMonth: boolean;
  key: string;
};

type HeaderCalendarProps = {
  markedDates?: CalendarMarkedDates;
  onSelectedDateChange?: (date: Date) => void;
  selectedDate?: Date;
};

type CalendarDayButtonProps = {
  activeBackgroundColor: string;
  activeTextColor: string;
  day: CalendarDay;
  inactiveText: string;
  isSelected: boolean;
  locale: string;
  markColor: string;
  onPress: (date: Date) => void;
  scale: number;
  selectedShadow: string;
  selectDateLabel: string;
};

const stripInitialIndex = 90;
const stripStartIndex = stripInitialIndex - 3;
const calendarFrameWidth = 402;
const calendarBackgroundWidth = 386;
const calendarCardWidth = 356;
const calendarCardHeight = 84;
const calendarCardRadius = 15;
const calendarBackgroundLayers = [
  { opacity: 0.18, x: 15 },
  { opacity: 0.18, x: 22 },
  { opacity: 0.18, x: 8 },
  { opacity: 0.18, x: 0 },
  { opacity: 0.18, x: 30 },
  { opacity: 0.44, x: 15 },
];

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function getDayDistance(fromDate: Date, toDate: Date) {
  const millisecondsInDay = 24 * 60 * 60 * 1000;

  return Math.round((startOfDay(toDate).getTime() - startOfDay(fromDate).getTime()) / millisecondsInDay);
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getWeekdayLabel(date: Date, locale: string) {
  const label = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date).replace('.', '');

  return label.charAt(0).toUpperCase() + label.slice(1);
}

function getScrollableDays(date: Date): CalendarDay[] {
  const startDate = addDays(startOfDay(date), -stripInitialIndex);

  return Array.from({ length: 181 }, (_, index) => {
    const dayDate = addDays(startDate, index);

    return {
      date: dayDate,
      inMonth: true,
      key: getDateKey(dayDate),
    };
  });
}

function CalendarDayButton({
  activeBackgroundColor,
  activeTextColor,
  day,
  inactiveText,
  isSelected,
  locale,
  markColor,
  onPress,
  scale,
  selectedShadow,
  selectDateLabel,
}: CalendarDayButtonProps) {
  const progress = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
      toValue: isSelected ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [isSelected, progress]);

  const activeScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });
  const activeTranslateY = progress.interpolate({ inputRange: [0, 1], outputRange: [2, 0] });

  return (
    <Pressable
      accessibilityLabel={`${selectDateLabel} ${day.date.getDate()}`}
      accessibilityRole="button"
      accessibilityState={isSelected ? { selected: true } : {}}
      onPress={() => onPress(day.date)}
      style={({ pressed }) => [
        styles.dayCell,
        {
          height: 84 * scale,
          opacity: pressed ? 0.72 : 1,
          width: 49 * scale,
        },
      ]}
    >
      <View
        style={[
          styles.dayInner,
          {
            borderRadius: 15 * scale,
            height: 58 * scale,
            minWidth: 49 * scale,
            paddingHorizontal: 6 * scale,
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeBackground,
            {
              backgroundColor: activeBackgroundColor,
              borderRadius: 15 * scale,
              opacity: progress,
              shadowColor: selectedShadow,
              transform: [{ scale: activeScale }, { translateY: activeTranslateY }],
            },
          ]}
        />
        <Text
          style={[
            styles.weekdayLabel,
            {
              color: isSelected ? activeTextColor : inactiveText,
              fontSize: 10 * scale,
            },
          ]}
        >
          {getWeekdayLabel(day.date, locale)}
        </Text>
        <Text
          style={[
            styles.dayNumber,
            {
              color: isSelected ? activeTextColor : inactiveText,
              fontSize: 19 * scale,
              lineHeight: 23 * scale,
              marginTop: 2 * scale,
            },
          ]}
        >
          {day.date.getDate()}
        </Text>
        <View
          style={[
            styles.dayDot,
            {
              backgroundColor: isSelected ? activeTextColor : markColor,
              borderRadius: 2.5 * scale,
              height: 5 * scale,
              marginTop: 4 * scale,
              opacity: isSelected ? 1 : 0.42,
              width: 5 * scale,
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

export function HeaderCalendar({ markedDates = {}, onSelectedDateChange, selectedDate }: HeaderCalendarProps) {
  const listRef = useRef<FlatList<CalendarDay>>(null);
  const { width } = useWindowDimensions();
  const scale = getDesignScale(width);
  const today = useMemo(() => startOfDay(new Date()), []);
  const currentSelectedDate = selectedDate ?? today;
  const { locale, t } = useLanguage();
  const { colors, resolvedTheme } = useAppTheme();
  const isDark = resolvedTheme === 'dark';
  const selectedDateKey = getDateKey(currentSelectedDate);
  const scrollableDays = useMemo(() => getScrollableDays(today), [today]);
  const mutedDot = isDark ? 'rgba(244,245,242,0.16)' : 'rgba(0,0,0,0.16)';
  const inactiveText = isDark ? 'rgba(244,245,242,0.5)' : 'rgba(0,0,0,0.65)';
  const activeBackgroundColor = isDark ? colors.primary : 'rgba(84,200,120,0.18)';
  const activeTextColor = isDark ? colors.primaryText : '#000000';
  const selectedShadow = isDark ? '#000000' : colors.darkGreen;
  const frameWidth = calendarFrameWidth * scale;
  const stageLeft = (width - frameWidth) / 2;
  const backgroundWidth = calendarBackgroundWidth * scale;
  const cardWidth = calendarCardWidth * scale;
  const cardHeight = calendarCardHeight * scale;
  const cardRadius = calendarCardRadius * scale;
  const stripItemWidth = cardWidth / 7;
  const selectedIndex = Math.min(
    scrollableDays.length - 1,
    Math.max(0, stripInitialIndex + getDayDistance(today, currentSelectedDate)),
  );

  useEffect(() => {
    const centeredIndex = Math.max(0, selectedIndex - 3);

    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        animated: true,
        index: centeredIndex,
        viewPosition: 0,
      });
    });
  }, [selectedIndex, stripItemWidth]);

  function handleSelectDate(date: Date) {
    onSelectedDateChange?.(date);
  }

  return (
    <View style={[styles.calendar, { paddingTop: 14 * scale }]}>
      <View
        style={[
          styles.stripWrapper,
          {
            height: cardHeight,
            left: stageLeft + 8 * scale,
            width: backgroundWidth,
          },
        ]}
      >
        {calendarBackgroundLayers.map((layer, index) => (
          <View
            key={`${layer.x}-${index}`}
            pointerEvents="none"
            style={[
              styles.calendarBackgroundLayer,
              {
                backgroundColor: `rgba(255,255,255,${layer.opacity})`,
                borderRadius: cardRadius,
                height: cardHeight,
                left: layer.x * scale,
                width: cardWidth,
              },
            ]}
          />
        ))}
        <FlatList
          ref={listRef}
          contentContainerStyle={[styles.stripContent, { minHeight: cardHeight }]}
          data={scrollableDays}
          getItemLayout={(_, index) => ({
            index,
            length: stripItemWidth,
            offset: stripItemWidth * index,
          })}
          horizontal
          initialScrollIndex={stripStartIndex}
          keyExtractor={(day) => day.key}
          onScrollToIndexFailed={({ averageItemLength, index }) => {
            listRef.current?.scrollToOffset({
              animated: true,
              offset: averageItemLength * index,
            });
          }}
          style={[
            styles.stripList,
            {
              height: cardHeight,
              left: 15 * scale,
              width: cardWidth,
            },
          ]}
          renderItem={({ item }) => (
            <View style={[styles.stripItem, { width: stripItemWidth }]}>
              <CalendarDayButton
                activeBackgroundColor={activeBackgroundColor}
                activeTextColor={activeTextColor}
                day={item}
                inactiveText={inactiveText}
                isSelected={item.key === selectedDateKey}
                locale={locale}
                markColor={markedDates[item.key]?.color ?? mutedDot}
                onPress={handleSelectDate}
                scale={scale}
                selectedShadow={selectedShadow}
                selectDateLabel={t('calendar', 'selectDate')}
              />
            </View>
          )}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  activeBackground: {
    borderRadius: 15,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    top: 0,
  },
  calendar: {
    paddingBottom: 0,
    paddingTop: 14,
  },
  dayCell: {
    alignItems: 'center',
    height: 84,
    justifyContent: 'center',
    width: 49,
  },
  dayDot: {
    borderRadius: 2.5,
    height: 5,
    marginTop: 4,
    width: 5,
  },
  dayInner: {
    alignItems: 'center',
    borderRadius: 15,
    height: 58,
    justifyContent: 'center',
    minWidth: 49,
    paddingHorizontal: 6,
  },
  dayNumber: {
    fontFamily: 'Inter_500Medium',
    fontSize: 19,
    letterSpacing: -0.25,
    lineHeight: 23,
    marginTop: 2,
  },
  stripContent: {
    alignItems: 'center',
    minHeight: 84,
    paddingHorizontal: 0,
  },
  stripItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripWrapper: {
    height: 84,
    position: 'relative',
  },
  calendarBackgroundLayer: {
    position: 'absolute',
    top: 0,
  },
  stripList: {
    position: 'absolute',
    top: 0,
  },
  weekdayLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    letterSpacing: -0.05,
    textAlign: 'center',
  },
});
