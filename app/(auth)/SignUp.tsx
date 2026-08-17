import InputField from "@/components/InputField";
import {router} from "expo-router";
import {StyleSheet, Text, useWindowDimensions, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useState} from "react";
import CustomButton from "@/components/CustomButton";
import {LinearGradient} from 'expo-linear-gradient';
import {icons} from "@/constants"
import {useAuth} from "@/context/AuthContext";


const SignUp = () => {
    const {height, width} = useWindowDimensions();
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
    })
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const { signup } = useAuth();

    const handleSignUp = async () => {
        if (!form.fullName || !form.email || !form.password) {
            setError("Please fill in all fields");
            return;
        }

        if (form.password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setIsSubmitting(true);
        setError("");

        const result = await signup(form.fullName, form.email, form.password);
        if (result.success) {
            router.replace("/SignIn");
        } else {
            setError(result.error || "Sign up failed. Please try again.");
            setIsSubmitting(false);
        }
    };

    return (

        <SafeAreaView style={[styles.mainContainer, {height, width}]}>

            <LinearGradient
                style={[styles.background, {height: height * 1.2}]}
                colors={["#1e293b", '#4f46e5']}

            />
            <Text style={styles.headerTxt}>Create Account</Text>
            <View style={{
                flexDirection: "row",
                alignSelf: "flex-start"
            }}>
                <Text style={styles.headerTxt2}>Already have an account?</Text>
                <Text onPress={() => {
                    router.replace('/SignIn')
                }} style={{
                    color: "#0172c2"
                }}> Sign in</Text>
            </View>
            <InputField label={"Name"} placeholder={"Amir mala"} onChangeText={(value: string) => {
                setForm({...form, fullName: value})
            }}
                        icon={icons.nameIcon}/>
            <InputField label={"Email"} placeholder={"...@email.com"} onChangeText={(value: string) => {
                setForm({...form, email: value})
            }}
                        icon={icons.emailIcon}/>
            <InputField label={"Password"} placeholder={"12345678"} onChangeText={(value: string) => {
                setForm({...form, password: value})
            }}
                        icon={icons.passwordIcon}/>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <CustomButton style={{
                alignSelf: "flex-end",
            }} label={"Sign Up"} onPress={handleSignUp}
                          icon={icons.enterIcon}
                          disabled={isSubmitting}
            />


        </SafeAreaView>

    );
};

export default SignUp;

const styles = StyleSheet.create({
    mainContainer: {
        flexDirection: "column",
        flex: 1,
        paddingTop: 60,
        paddingHorizontal: 15,
        alignItems: "center"
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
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
    }
});