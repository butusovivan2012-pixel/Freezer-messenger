                
                
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";

import { supabase } from "./supabase";

export default function App() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const register = async () => {
    setMessage("");

    if (!email.trim() || !password || !name.trim()) {
      setMessage("Заполни все поля.");
      return;
    }

    if (password.length < 8) {
      setMessage("Пароль должен содержать минимум 8 символов.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Пароли не совпадают.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: name.trim()
        }
      }
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (!data.session) {
      setMessage(
        "Проверь почту и подтверди регистрацию по ссылке из письма."
      );
    } else {
      setMessage("Аккаунт создан!");
    }
  };

  const login = async () => {
    setMessage("");
    setLoading(true);

    const { error } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

    setLoading(false);

    if (error) {
      setMessage("Не удалось войти: " + error.message);
    }
  };

  const resetPassword = async () => {
    if (!email.trim()) {
      setMessage("Сначала введи свою почту.");
      return;
    }

    setLoading(true);

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email.trim()
      );

    setLoading(false);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        "Если для этой почты есть аккаунт, письмо для восстановления отправлено."
      );
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  if (user) {
    const displayName =
      user.user_metadata?.display_name || "Пользователь FREEZER";

    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        <Text style={styles.logo}>FREEZER</Text>
        <Text style={styles.subtitle}>ТВОЁ ОБЩЕНИЕ. ТВОЙ МИР.</Text>

        <View style={styles.card}>
          <Text style={styles.title}>Добро пожаловать!</Text>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.info}>{user.email}</Text>

          <Text style={styles.info}>
            Аккаунт успешно подключён.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={logout}
          >
            <Text style={styles.buttonText}>Выйти</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>FREEZER</Text>
        <Text style={styles.subtitle}>
          ТВОЁ ОБЩЕНИЕ. ТВОЙ МИР.
        </Text>

        <View style={styles.card}>
          <Text style={styles.title}>
            {mode === "register"
              ? "Создать аккаунт"
              : mode === "reset"
              ? "Восстановление"
              : "С возвращением"}
          </Text>

          {mode === "register" && (
            <TextInput
              style={styles.input}
              placeholder="Твоё имя"
              placeholderTextColor="#858397"
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Электронная почта"
            placeholderTextColor="#858397"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          {mode !== "reset" && (
            <TextInput
              style={styles.input}
              placeholder="Пароль"
              placeholderTextColor="#858397"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          )}

          {mode === "register" && (
            <TextInput
              style={styles.input}
              placeholder="Повтори пароль"
              placeholderTextColor="#858397"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          )}

          {message !== "" && (
            <Text style={styles.message}>{message}</Text>
          )}

          <TouchableOpacity
            style={styles.button}
            disabled={loading}
            onPress={
              mode === "register"
                ? register
                : mode === "reset"
                ? resetPassword
                : login
            }
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {mode === "register"
                  ? "Зарегистрироваться"
                  : mode === "reset"
                  ? "Отправить письмо"
                  : "Войти"}
              </Text>
            )}
          </TouchableOpacity>

          {mode === "login" && (
            <TouchableOpacity
              onPress={() => {
                setMessage("");
                setMode("reset");
              }}
            >
              <Text style={styles.link}>
                Забыли пароль?
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => {
              setMessage("");
              setMode(
                mode === "register" ? "login" : "register"
              );
            }}
          >
            <Text style={styles.link}>
              {mode === "register"
                ? "Уже есть аккаунт? Войти"
                : "Нет аккаунта? Создать"}
            </Text>
          </TouchableOpacity>

          {mode === "reset" && (
            <TouchableOpacity
              onPress={() => {
                setMessage("");
                setMode("login");
              }}
            >
              <Text style={styles.link}>Назад ко входу</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.footer}>
          FREEZER • PRIVATE MESSENGER
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101019",
    justifyContent: "center"
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: 7,
    textAlign: "center"
  },
  subtitle: {
    color: "#858397",
    fontSize: 10,
    letterSpacing: 3,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 35
  },
  card: {
    backgroundColor: "#1C1B29",
    padding: 22,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#302B48"
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 25,
    textAlign: "center"
  },
  input: {
    backgroundColor: "#292738",
    color: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    fontSize: 15
  },
  button: {
    backgroundColor: "#7957FF",
    padding: 17,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },
  link: {
    color: "#AA96FF",
    textAlign: "center",
    marginTop: 22,
    fontSize: 14
  },
  message: {
    color: "#D1C6FF",
    textAlign: "center",
    marginVertical: 12,
    lineHeight: 20
  },
  name: {
    color: "#FFFFFF",
    fontSize: 22,
    textAlign: "center",
    marginBottom: 12
  },
  info: {
    color: "#AAA6BC",
    textAlign: "center",
    marginVertical: 8
  },
  footer: {
    color: "#656176",
    textAlign: "center",
    marginTop: 30,
    fontSize: 10,
    letterSpacing: 2
  }
});
      
