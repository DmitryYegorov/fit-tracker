import { router } from "expo-router";
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from "react-native"

export default function LoginScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Fit Tracker</Text>
            <Text style={styles.subtitle}>Войти в аккаунт</Text>

            <TextInput 
                placeholder="Email" 
                style={styles.input}
                placeholderTextColor={"#555"}
            />
            <TextInput
                placeholder="Пароль"
                secureTextEntry
                style={styles.input}
                placeholderTextColor={"#555"}
            />

            <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>Войти</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/register')}>
                <Text style={styles.link}>Нет аккаунта? Зарегистрироваться</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111',
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 36,
        color: '#666',
    },
    link: {
        color: '#a78bfa',
        fontSize: 14,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#1c1c1c',
        borderRadius: 10,
        color: '#fff',
        borderColor: '#444',
        borderWidth: 1,
        padding: 14,
        fontSize: 16,
        marginBottom: 16,
    },
    button: {
        backgroundColor: '#7c3aed',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
});     