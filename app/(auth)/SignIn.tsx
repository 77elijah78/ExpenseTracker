import {SafeAreaView} from "react-native-safe-area-context";
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import {router} from "expo-router"
import InputField from "@/components/InputField";
import {useState} from "react";
import CustomButton from "@/components/CustomButton";
import {icons} from "@/constants"
import {LinearGradient} from 'expo-linear-gradient';
import {getUserByEmailQuery} from "@/database/queries";

const SignIn = () => {
    const {height} = useWindowDimensions();
    const [form, setForm] = useState({
        email: "",
        password: "",
    })
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSignIn = async () => {
        if (!form.email || !form.password) {
            setError("Please fill in all fields");
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            const user = await getUserByEmailQuery(form.email);
            if (!user) {
                setError("User not found. Please sign up first.");
                setIsSubmitting(false);
                return;
            }
            router.replace("/(root)/Home");
        } catch {
            setError("Sign in failed. Please try again.");
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.mainContainer}>
            <LinearGradient
                style={[styles.background, {height: height * 1.2}]}
                colors={["#1e293b", '#4f46e5']}

            />
            <Text style={styles.headerTxt}>Login</Text>
            <View style={{
                flexDirection: "row",
                alignSelf: "flex-start"
            }}>
                <Text style={styles.headerTxt2}>Don`t have an account?</Text>
                <Text style={{
                    color: "#0172c2"
                }} onPress={() => {
                    router.replace("/SignUp")
                }}> Sign up</Text>
            </View>
            <InputField label={"Email"} placeholder={""} onChangeText={(value) => {
                setForm({...form, email: value})
            }}
                        icon={icons.emailIcon}/>
            <InputField label={"Password"} placeholder={""} onChangeText={(value) => {
                setForm({...form, password: value})
            }}
                        icon={icons.passwordIcon}/>
            <Text style={{
                alignSelf: "flex-start",
                marginLeft: 10,
                color: "#0172c2"
            }}>Forget password?</Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <CustomButton label={"Login"} onPress={handleSignIn}
                          style={{
                              alignSelf: "flex-end",
                          }}
                          icon={icons.enterIcon}
                          disabled={isSubmitting}
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flexDirection: "column",
        flex: 1,
        paddingTop: 60,
        paddingHorizontal: 15,
        alignItems: "center"
    },
    headerTxt: {
        fontSize: 30,
        color: "#000",
        marginBottom: 15,
        marginTop: 100,
        alignSelf: "flex-start",
    },
    headerTxt2: {
        fontSize: 15,
        color: "#6b8280",
        alignSelf: "flex-start",
        marginBottom: 20,
    },
    errorText: {
        color: "red",
        marginVertical: 10,
        alignSelf: "flex-start",
        marginLeft: 10,
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
    }
})

export default SignIn;