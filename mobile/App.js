                
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
  Animated
} from "react-native";

const initialChats = [
  { id: 1, name: "Alex", message: "Привет! Как дела?", time: "12:45", color: "#7957FF" },
  { id: 2, name: "Мария", message: "Отправила фотографию", time: "11:30", color: "#D45B9D" },
  { id: 3, name: "Daniel", message: "Увидимся завтра!", time: "Вчера", color: "#278F9C" },
  { id: 4, name: "FREEZER", message: "Добро пожаловать!", time: "Вчера", color: "#7957FF" }
];

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("Чаты");

  // Анимация заставки
  const [splash, setSplash] = useState(true);
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true
      })
    ]).start();

    Animated.timing(textOpacity, {
      toValue: 1,
      duration: 800,
      delay: 800,
      useNativeDriver: true
    }).start();

    const timer = setTimeout(() => {
      setSplash(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const sendMessage = () => {
    if (!message.trim() || !selected) return;

    setChats(old =>
      old.map(chat =>
        chat.id === selected.id
          ? { ...chat, message: message.trim(), time: "Сейчас" }
          : chat
      )
    );

    setMessage("");
  };

  // Экран заставки
  if (splash) {
    return (
      <View style={styles.splash}>
        <StatusBar hidden />

        <Animated.View
          style={[
            styles.splashLogo,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }]
            }
          ]}
        >
          <Text style={styles.splashLetter}>F</Text>
        </Animated.View>

        <Animated.Text
          style={[
            styles.splashTitle,
            { opacity: textOpacity }
          ]}
        >
          FREEZER
        </Animated.Text>

        <Animated.Text
          style={[
            styles.splashSubtitle,
            { opacity: textOpacity }
          ]}
        >
          ТВОЁ ОБЩЕНИЕ. ТВОЙ МИР.
        </Animated.Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#101019" />

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>FREEZER</Text>
          <Text style={styles.subtitle}>ТВОЁ ОБЩЕНИЕ. ТВОЙ МИР.</Text>
        </View>
        <TouchableOpacity style={styles.avatar}>
          <Text style={styles.avatarText}>F</Text>
        </TouchableOpacity>
      </View>

      {selected ? (
        <>
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <Text style={styles.back}>‹</Text>
            </TouchableOpacity>
            <View style={styles.chatTitle}>
              <Text style={styles.name}>{selected.name}</Text>
              <Text style={styles.online}>FREEZER CHAT</Text>
            </View>
          </View>

          <ScrollView style={styles.messages}>
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Это локальный просмотр переписки.
                Онлайн-доставка появится после подключения аккаунтов.
              </Text>
            </View>
            <View style={styles.bubble}>
              <Text style={styles.messageText}>{selected.message}</Text>
            </View>
          </ScrollView>

          <View style={styles.composer}>
            <TextInput
              style={styles.input}
              placeholder="Сообщение..."
              placeholderTextColor="#77778A"
              value={message}
              onChangeText={setMessage}
            />
            <TouchableOpacity style={styles.send} onPress={sendMessage}>
              <Text style={styles.sendText}>➤</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <View style={styles.welcome}>
            <Text style={styles.heading}>Твои чаты</Text>
            <Text style={styles.description}>
              Общайся без границ
            </Text>
          </View>

          <TextInput
            style={styles.search}
            placeholder="⌕  Поиск чатов..."
            placeholderTextColor="#77778A"
            value={search}
            onChangeText={setSearch}
          />

          <ScrollView style={styles.list}>
            {chats
              .filter(chat =>
                chat.name.toLowerCase().includes(search.toLowerCase())
              )
              .map(chat => (
                <TouchableOpacity
                  key={chat.id}
                  style={styles.chatItem}
                  onPress={() => setSelected(chat)}
                >
                  <View style={[styles.contactAvatar, { backgroundColor: chat.color }]}>
                    <Text style={styles.contactInitial}>
                      {chat.name[0]}
                    </Text>
                  </View>
                  <View style={styles.chatInfo}>
                    <Text style={styles.name}>{chat.name}</Text>
                    <Text style={styles.preview} numberOfLines={1}>
                      {chat.message}
                    </Text>
                  </View>
                  <Text style={styles.time}>{chat.time}</Text>
                </TouchableOpacity>
              ))}
          </ScrollView>

          <View style={styles.bottom}>
            {["Чаты", "Контакты", "Профиль"].map(item => (
              <TouchableOpacity
                key={item}
                onPress={() => setTab(item)}
                style={styles.tab}
              >
                <Text style={[
                  styles.tabText,
                  tab === item && styles.activeTab
                ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab !== "Чаты" && (
            <View style={styles.tabNotice}>
              <Text style={styles.description}>
                Раздел «{tab}» будет добавлен в следующей версии.
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: "#050508",
    alignItems: "center",
    justifyContent: "center"
  },
  splashLogo: {
    width: 130,
    height: 130,
    borderRadius: 38,
    backgroundColor: "#171126",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#7957FF",
    shadowColor: "#7957FF",
    shadowOpacity: 0.9,
    shadowRadius: 35,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20
  },
  splashLetter: {
    color: "#A58CFF",
    fontSize: 95,
    fontWeight: "900",
    textShadowColor: "#7957FF",
    textShadowRadius: 25
  },
  splashTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: 8,
    marginTop: 28
  },
  splashSubtitle: {
    color: "#81769F",
    fontSize: 9,
    letterSpacing: 3,
    marginTop: 10
  },

  container: { flex: 1, backgroundColor: "#101019", paddingTop: 12 },
  header: {
    paddingHorizontal: 22, paddingVertical: 18,
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center"
  },
  logo: { color: "#FFFFFF", fontSize: 27, fontWeight: "900", letterSpacing: 3 },
  subtitle: { color: "#858397", fontSize: 9, letterSpacing: 2, marginTop: 5 },
  avatar: {
    width: 43, height: 43, borderRadius: 15,
    backgroundColor: "#7957FF", alignItems: "center", justifyContent: "center"
  },
  avatarText: { color: "white", fontSize: 22, fontWeight: "bold" },
  welcome: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 18 },
  heading: { color: "white", fontSize: 29, fontWeight: "bold" },
  description: { color: "#89889B", fontSize: 13, marginTop: 6 },
  search: {
    marginHorizontal: 20, marginBottom: 15, padding: 15,
    borderRadius: 15, backgroundColor: "#1C1C29",
    color: "white", fontSize: 15
  },
  list: { flex: 1, paddingHorizontal: 20 },
  chatItem: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 15, borderBottomWidth: 1,
    borderBottomColor: "#252432"
  },
  contactAvatar: {
    width: 53, height: 53, borderRadius: 19,
    alignItems: "center", justifyContent: "center"
  },
  contactInitial: { color: "white", fontSize: 21, fontWeight: "bold" },
  chatInfo: { flex: 1, marginLeft: 14 },
  name: { color: "white", fontSize: 16, fontWeight: "bold" },
  preview: { color: "#9291A2", fontSize: 13, marginTop: 6 },
  time: { color: "#77768B", fontSize: 11 },
  bottom: {
    flexDirection: "row", justifyContent: "space-around",
    paddingVertical: 18, borderTopWidth: 1, borderTopColor: "#292837"
  },
  tab: { padding: 5 },
  tabText: { color: "#858397", fontSize: 13 },
  activeTab: { color: "#A58CFF", fontWeight: "bold" },
  chatHeader: {
    flexDirection: "row", alignItems: "center",
    padding: 18, borderBottomWidth: 1, borderBottomColor: "#292837"
  },
  back: { color: "white", fontSize: 35, marginRight: 18 },
  chatTitle: { gap: 4 },
  online: { color: "#A58CFF", fontSize: 10, letterSpacing: 1 },
  messages: { flex: 1, padding: 20 },
  notice: {
    backgroundColor: "#242136", borderRadius: 12,
    padding: 12, marginBottom: 22
  },
  noticeText: { color: "#B9ADD9", fontSize: 12, textAlign: "center" },
  bubble: {
    backgroundColor: "#7957FF", padding: 14,
    borderRadius: 17, alignSelf: "flex-start", maxWidth: "85%"
  },
  messageText: { color: "white", fontSize: 15 },
  composer: {
    flexDirection: "row", alignItems: "center",
    padding: 14, borderTopWidth: 1, borderTopColor: "#292837"
  },
  input: {
    flex: 1, backgroundColor: "#222130", color: "white",
    padding: 14, borderRadius: 17, fontSize: 15
  },
  send: {
    marginLeft: 10, backgroundColor: "#7957FF",
    width: 48, height: 48, borderRadius: 16,
    alignItems: "center", justifyContent: "center"
  },
  sendText: { color: "white", fontSize: 22 },
  tabNotice: { padding: 15, alignItems: "center" }
});
  
