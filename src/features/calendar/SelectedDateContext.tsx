import { createContext, PropsWithChildren, useContext } from 'react';

type SelectedDateContextValue = {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  shiftSelectedDate: (days: number) => void;
};

const SelectedDateContext = createContext<SelectedDateContextValue | null>(null);

export function startOfCalendarDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addCalendarDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return startOfCalendarDay(nextDate);
}

export function SelectedDateProvider({
  children,
  selectedDate,
  setSelectedDate,
}: PropsWithChildren<{
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}>) {
  function shiftSelectedDate(days: number) {
    setSelectedDate(addCalendarDays(selectedDate, days));
  }

  return (
    <SelectedDateContext.Provider value={{ selectedDate, setSelectedDate, shiftSelectedDate }}>
      {children}
    </SelectedDateContext.Provider>
  );
}

export function useSelectedDate() {
  const context = useContext(SelectedDateContext);

  if (!context) {
    throw new Error('useSelectedDate must be used inside SelectedDateProvider');
  }

  return context;
}
