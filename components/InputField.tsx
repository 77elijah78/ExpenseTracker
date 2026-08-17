import {
    StyleSheet,
    TextInput,
    TouchableWithoutFeedback,
    useWindowDimensions,
    View,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    Image
} from "react-native";
import {useState} from "react";
import {InputFieldProps} from "@/types";


const InputField = ({label, placeholder, onChangeText, icon, ...props}: InputFieldProps) => {

    const {height, width} = useWindowDimensions()
    const [isFocused, setIsFocused] = useState(false)
    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'padding' : 'height'}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} {...props}>
                <View style={{
                    width: width, paddingHorizontal: 15
                }}>

                    <View style={[styles.textInputContainer, {
                        height: height * 0.06, borderColor: isFocused ? "#0172c2" : "gray",
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 15
                    }]}>
                        {icon && <Image source={icon} style={{ width: 20, height: 20 }}/>}
                        <View style={styles.separator} />
                        <TextInput style={{
                            flex: 1,
                        }} onChangeText={onChangeText} placeholder={label}
                                   onFocus={() => setIsFocused(true)}
                                   onBlur={() => setIsFocused(false)}/>
                    </View>

                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    )
};

const styles = StyleSheet.create({
    mainContainer: {
        flexDirection: "column", paddingHorizontal: 15
    }, textLabel: {
        fontSize: 15, color: "gray"
    }, textInputContainer: {
        borderRadius: 25,
        backgroundColor: "white",
        paddingHorizontal: 20,
        borderWidth: 2,
        marginVertical: 20,
        paddingVertical: 2
    },
    separator: {
        width: 1,
        height: 20,
        backgroundColor: "#ccc",
        marginHorizontal: 10,
    }
});

export default InputField;
