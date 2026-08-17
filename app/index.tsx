import {Redirect} from "expo-router";

const index = () => {
    return (
        <Redirect href="/(auth)/SignIn"/>
    )
}

export default index;