import { icons } from '@/constants';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import CustomButton from './CustomButton';

interface DateInputFieldProps {
  value?: string;
  onDateChange?: (value: string) => void;
}

const DateInputField = ({ value = "", onDateChange }: DateInputFieldProps) => {
    const { height, width } = useWindowDimensions();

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

  const handleCalendarPress = () => {
    setCalenderVisible(!calenderVisible);
  };

    return (
        <KeyboardAvoidingView>
        <View>
        <View style={[
        styles.inputContainer,
        { height: height * 0.08, width: width - 30 },
      ]}>
        <Image source={icons.dateIcon} style={styles.icon} />
            <TextInput 
            style={styles.input} 
            placeholder="YYYY - MM - DD" 
            onChangeText={handleDateChange}
            showSoftInputOnFocus={false}
            value={selectedDate}
            onPress={handleCalendarPress}
            editable={false}
             />
            <CustomButton style={{
                height:height*0.075,
                width:width*0.35,
                borderRadius:30,
                backgroundColor: "#2b9efcff",
            }} 
            label={'Today'} 
            textStyle={{
                fontSize:16,
                fontWeight:"600",
            }}
            onPress={() => {
                 selectToday();
            } }/>
            
      </View>
      {calenderVisible ? <Calendar
        onDayPress={day => {
          setSelectedDate(day.dateString);
          setCalenderVisible(false);
          onDateChange?.(day.dateString);
        }}
        style={{
          marginHorizontal: 15,
          borderRadius: 15,
        }}
        markedDates={{
          [selectedDate]: {
            selected: true,
            selectedColor: '#4CAF50',
          },
        }}
      /> : null}
        </View>
        </KeyboardAvoidingView>
        
    );
}   

const styles = StyleSheet.create({
  inputContainer: {
    marginHorizontal: 15,
    borderRadius: 45,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e4f1ffff",
    marginTop:30,
    marginBottom:10,
    paddingLeft:20,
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
})

export default DateInputField;