import { icons } from '@/constants';
import { useState } from 'react';
import { Image, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import CustomButton from './CustomButton';
import { useAppTheme } from '@/theme/useAppTheme';

interface DateInputFieldProps {
  value?: string;
  onDateChange?: (value: string) => void;
}

const DateInputField = ({ value = "", onDateChange }: DateInputFieldProps) => {
    const { height, width } = useWindowDimensions();
    const theme = useAppTheme();

    const [selectedDate, setSelectedDate] = useState(value);
    const [calenderVisible, setCalenderVisible] = useState(false);

  const selectToday = () => {
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    setSelectedDate(dateString);
    onDateChange?.(dateString);
  };

  const handleDateChange = (text: string) => {
    setSelectedDate(text);
    onDateChange?.(text);
  };

  const toggleCalendar = () => {
    setCalenderVisible(!calenderVisible);
  };

  const onDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
    setCalenderVisible(false);
    onDateChange?.(day.dateString);
  };

    return (
        <View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={toggleCalendar}
            style={[
              styles.inputContainer,
              { height: height * 0.08, width: width - 30, backgroundColor: theme.inputBackground, borderColor: theme.inputBorder },
            ]}
          >
            <Image source={icons.dateIcon} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="YYYY - MM - DD"
              placeholderTextColor={theme.textMuted}
              onChangeText={handleDateChange}
              showSoftInputOnFocus={false}
              value={selectedDate}
              editable={false}
            />
            <CustomButton
              style={{
                height: height * 0.06,
                width: width * 0.3,
                borderRadius: 30,
                backgroundColor: theme.primary,
              }}
              label={'Today'}
              textStyle={{ fontSize: 16, fontWeight: "600", color: "#fff" }}
              onPress={selectToday}
            />
          </TouchableOpacity>

          {calenderVisible ? (
            <Calendar
              onDayPress={onDayPress}
              style={[styles.calendar, { backgroundColor: theme.surface, borderColor: theme.border }]}
              theme={{
                calendarBackground: theme.surface,
                textSectionTitleColor: theme.textMuted,
                dayTextColor: theme.text,
                todayTextColor: theme.primary,
                selectedDayBackgroundColor: theme.primary,
                selectedDayTextColor: "#ffffff",
                monthTextColor: theme.text,
                arrowColor: theme.primary,
              }}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: theme.primary,
                },
              }}
            />
          ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
  inputContainer: {
    marginHorizontal: 15,
    borderRadius: 45,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 10,
    paddingLeft: 20,
    borderWidth: 1,
  },
  icon: {
    width: 20,
    height: 20,
  },
  input: {
    fontSize: 18,
    paddingHorizontal: 10,
    flex: 1,
  },
  calendar: {
    marginHorizontal: 15,
    marginTop: 8,
    borderRadius: 15,
    borderWidth: 1,
    overflow: "hidden",
  },
});

export default DateInputField;
