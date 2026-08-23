import { StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useAppTheme } from "@/theme/useAppTheme";

interface DescriptionInputFieldProps {
  value?: string;
  onDescriptionChange?: (value: string) => void;
}

const DescriptionInputField = ({ value = "", onDescriptionChange }: DescriptionInputFieldProps) => {
  const {height, width} = useWindowDimensions();
  const theme = useAppTheme();
  return (
    <View style={[styles.container, {height: height * 0.3, width: width - 30, backgroundColor: theme.inputBackground, borderColor: theme.inputBorder}]}>
      <Text style={[styles.text, { color: theme.textMuted }]}>
        Description
      </Text>
      <TextInput 
        style={[styles.inputContainer, { color: theme.text }]} 
        underlineColorAndroid={theme.inputBorder} 
        placeholderTextColor={theme.textMuted}
        multiline={true}
        value={value}
        onChangeText={onDescriptionChange}
        placeholder="Enter expense description"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 15,
    backgroundColor:"#e4f1ffff",
    borderWidth: 1,
    borderRadius:45,
    marginVertical:15,
    paddingHorizontal:25,
    paddingVertical:20,
  },
  text:{
    fontSize:18,
    fontWeight:"200",
    color:"#969696ff",
  },
  inputContainer: {
    marginTop:10,
    flex:1,
    fontSize:18,
    textAlignVertical:"top",
    flexDirection:"column",
  },
});

export default DescriptionInputField;
