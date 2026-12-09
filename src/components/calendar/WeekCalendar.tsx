import { Colors } from "@/src/constants/theme";
import { addWeeks, getWeekDays } from "@/src/utils/date";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import DateItem from "./DateItem";

type WeekCalendarProps = {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  todayResetRequest: number;
};

export default function WeekCalendar({
  selectedDate,
  onSelectDate,
  todayResetRequest,
}: WeekCalendarProps) {
  const [calendarWidth, setCalendarWidth] = useState(0);
  const weeks = useMemo(() => {
    const today = new Date();
    const result = [];

    for (let i = -522; i <= 522; i++) {
      result.push(i);
    }

    return result.map((o) => getWeekDays(addWeeks(today, o)));
  }, []);
  const listRef = useRef<FlatList<(typeof weeks)[number]>>(null);

  const selectedWeekIndex = useMemo(
    () =>
      weeks.findIndex((weekDays) =>
        weekDays.some((day) => day.fullDate === selectedDate),
      ),
    [weeks, selectedDate],
  );

  // 初回表示時は選択中の日付（通常は今日）を含む週から表示する
  // 見つからない場合は今日の週（weeksの中央）を表示する
  const todayWeekIndex = Math.floor(weeks.length / 2);
  const initialIndex =
    selectedWeekIndex === -1 ? todayWeekIndex : selectedWeekIndex;

  useEffect(() => {
    if (calendarWidth === 0) return;

    const weekIndex = selectedWeekIndex;

    if (weekIndex === -1) return;

    listRef.current?.scrollToIndex({
      index: weekIndex,
      animated: true,
    });
  }, [selectedWeekIndex, calendarWidth, todayResetRequest]);

  return (
    <View
      onLayout={(event) => setCalendarWidth(event.nativeEvent.layout.width)}
    >
      {calendarWidth > 0 && (
        <FlatList
          key={calendarWidth}
          ref={listRef}
          data={weeks}
          horizontal
          pagingEnabled
          initialScrollIndex={initialIndex}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => String(index)}
          getItemLayout={(_, index) => ({
            length: calendarWidth,
            offset: calendarWidth * index,
            index,
          })}
          renderItem={({ item: weekDays }) => (
            <View style={[styles.weekRow, { width: calendarWidth }]}>
              {weekDays.map((item) => (
                <DateItem
                  key={item.fullDate}
                  date={item.date}
                  content={item.content}
                  selected={item.fullDate === selectedDate}
                  highlighted={item.isToday}
                  onPress={() => onSelectDate(item.fullDate)}
                />
              ))}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 1,
    backgroundColor: Colors.themeGreenLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.themeGreenDark,
  },
});
