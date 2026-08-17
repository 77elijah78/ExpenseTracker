import { StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";

interface DescriptionInputFieldProps {
  value?: string;
  onDescriptionChange?: (value: string) => void;
}

const DescriptionInputField = ({ value = "", onDescriptionChange }: DescriptionInputFieldProps) => {
  const {height, width} = useWindowDimensions();
  return (
    <View style={[styles.container, {height: height * 0.3, width: width - 30}]}>
      <Text style={styles.text}>
        Description
      </Text>
      <TextInput 
        style={styles.inputContainer} 
        underlineColorAndroid={"#d4d4d4ff"} 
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
