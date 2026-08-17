import {TouchableOpacity, StyleSheet, Text, useWindowDimensions, Image, ActivityIndicator} from "react-native";
import {CustomButtonProps} from "@/types";


const CustomButton = ({
                          onPress,
                          label,
                          style,
                          icon,
                          textStyle,
                          disabled = false,
                          ...props
                      }: CustomButtonProps) => {

    const {height, width} = useWindowDimensions()

    return (

        <TouchableOpacity onPress={onPress}
                          style={[styles.buttonContainer, {
                              width: width * 0.3,
                              height: height * 0.06,
                              opacity: disabled ? 0.6 : 1,
                          }, style]} {...props} disabled={disabled} >
            <Text style={[{
                color: "#eaeaea",
                marginHorizontal: 5
            }, textStyle]}>{label}</Text>
            {icon && <Image source={icon} style={{ width: 20, height: 20, marginLeft: 5 }}/>}
            {disabled && <ActivityIndicator size="small" color="#fff" style={{ marginLeft: 5 }} />}
        </TouchableOpacity>

    )
}

const styles = StyleSheet.create({
    buttonContainer: {
        borderRadius: 25,
        elevation: 5,
        backgroundColor: "#4f46e5",
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 30,
        flexDirection: "row",
    }
})


export default CustomButton;