
import React, { useEffect, useRef, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  FlatList, StyleSheet, StatusBar, ActivityIndicator,
  KeyboardAvoidingView, Platform, Animated, Modal
} from "react-native";
import { supabase } from "./supabase";

const PURPLE = "#873BFF";
const BG = "#090811";
const PANEL = "#171421";
const MUTED = "#9992AA";

const initialChats = [
  { id: "1", name: "Макс", avatar: "😎", message: "Скоро буду! 🚀", time: "21:43", unread: 2, online: true },
  { id: "2", name: "Аня 💜", avatar: "👩🏻", message: "Хорошо, увидимся!", time: "21:37", unread: 1, online: true },
  { id: "3", name: "FREEZER Channel", avatar: "🐈‍⬛", message: "Новый апдейт уже здесь!", time: "20:15", unread: 0, online: false },
  { id: "4", name: "Рома", avatar: "🧑🏻", message: "Где ты?", time: "18:37", unread: 0, online: false },
  { id: "5", name: "Группа проекта", avatar: "👥", message: "Обсуждаем обновление!", time: "17:20", unread: 0, online: false }
];

const initialMessages = {
  "1": [
    { id: "m1", text: "Привет! 👋", mine: false, time: "21:40" },
    { id: "m2", text: "Привет! 😺", mine: true, time: "21:41" },
    { id: "m3", text: "Как дела?", mine: true, time: "21:42" },
    { id: "m4", text: "Отлично! А ты?", mine: false, time: "21:42" }
  ],
  "2": [
    { id: "m5", text: "Привет 💜", mine: false, time: "21:20" },
    { id: "m6", text: "Как настроение?", mine: true, time: "21:21" }
  ]
};

const stickerSet = [
  { face: "😻", title: "Влюблённый кот" },
  { face: "😹", title: "Смешной кот" },
  { face: "😿", title: "Грустный кот" },
  { face: "😴", title: "Спящий кот" },
  { face: "😎", title: "Крутой кот" },
  { face: "🐈‍⬛", title: "Наш маскот" },
  { face: "💜", title: "Сердечко" },
  { face: "👑", title: "Корона FREEZER" }
];


const PROFILE_AVATARS = ["🐈‍⬛", "🐱", "😼", "😻", "🐾", "🖤"];

const BANNER_THEMES = [
  { name: "Purple Dream", color: "#30105C", accent: "#A855F7" },
  { name: "Night Sky", color: "#10152F", accent: "#5865F2" },
  { name: "Neon Violet", color: "#3B145D", accent: "#D946EF" },
  { name: "Dark Galaxy", color: "#17102E", accent: "#8B5CF6" }
];


function Avatar({ emoji = "🐈‍⬛", size = 52, online = false }) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.avatar, {
        width: size, height: size, borderRadius: size / 2
      }]}>
        <Text style={{ fontSize: size * 0.48 }}>{emoji}</Text>
      </View>
      {online && <View style={styles.onlineDot} />}
    </View>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState("Чаты");
  const [chats, setChats] = useState(initialChats);
  const [messages, setMessages] = useState(initialMessages);
  const [selectedChat, setSelectedChat] = useState(null);
  const [search, setSearch] = useState("");
  const [messageText, setMessageText] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [callTarget, setCallTarget] = useState(null);
  const [callType, setCallType] = useState("audio");
  const [profileName, setProfileName] = useState("");

  const menuAnim = useRef(new Animated.Value(0)).current;
  const stickerAnim = useRef(new Animated.Value(0)).current;
  const tabAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data?.session?.user ?? null);
        setLoading(false);
      }
    }).catch(() => {
      if (mounted) setLoading(false);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (mounted) setUser(session?.user ?? null);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      setProfileName(
        user.user_metadata?.display_name ||
        user.email?.split("@")[0] ||
        "Пользователь"
      );
    }
  }, [user]);

  const openMenu = () => {
    setShowMenu(true);
    menuAnim.setValue(0);
    Animated.spring(menuAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(menuAnim, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true
    }).start(() => setShowMenu(false));
  };

  const toggleStickers = () => {
    const next = !showStickers;
    setShowStickers(next);
    Animated.timing(stickerAnim, {
      toValue: next ? 1 : 0,
      duration: 200,
      useNativeDriver: true
    }).start();
  };

  const switchTab = (next) => {
    setTab(next);
    setSelectedChat(null);
    setSearch("");
    setShowStickers(false);
    Animated.sequence([
      Animated.timing(tabAnim, {
        toValue: 0.94,
        duration: 70,
        useNativeDriver: true
      }),
      Animated.spring(tabAnim, {
        toValue: 1,
        useNativeDriver: true
      })
    ]).start();
  };

  const register = async () => {
    setAuthMessage("");

    if (!name.trim() || !email.trim() || !password) {
      setAuthMessage("Заполни все поля.");
      return;
    }

    if (password.length < 8) {
      setAuthMessage("Пароль должен быть не короче 8 символов.");
      return;
    }

    if (password !== confirmPassword) {
      setAuthMessage("Пароли не совпадают.");
      return;
    }

    setAuthLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: name.trim() }
        }
      });

      if (error) throw error;

      if (!data.session) {
        setAuthMessage("Проверь почту и подтверди регистрацию.");
      } else {
        setAuthMessage("Аккаунт создан!");
      }
    } catch (error) {
      setAuthMessage(error.message || "Ошибка регистрации.");
    } finally {
      setAuthLoading(false);
    }
  };

  const login = async () => {
    setAuthMessage("");

    if (!email.trim() || !password) {
      setAuthMessage("Введи почту и пароль.");
      return;
    }

    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;
    } catch (error) {
      setAuthMessage(error.message || "Не удалось войти.");
    } finally {
      setAuthLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!email.trim()) {
      setAuthMessage("Сначала введи электронную почту.");
      return;
    }

    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim()
      );

      if (error) throw error;

      setAuthMessage("Если аккаунт существует, письмо отправлено.");
    } catch (error) {
      setAuthMessage(error.message || "Не удалось отправить письмо.");
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    closeMenu();
    await supabase.auth.signOut();
    setSelectedChat(null);
    setTab("Чаты");
  };

  const sendMessage = (text = messageText) => {
    if (!selectedChat || !text.trim()) return;

    const cleanText = text.trim();

    const newMessage = {
      id: String(Date.now()),
      text: cleanText,
      mine: true,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    setMessages(prev => ({
      ...prev,
      [selectedChat.id]: [
        ...(prev[selectedChat.id] || []),
        newMessage
      ]
    }));

    setChats(prev => prev.map(chat =>
      chat.id === selectedChat.id
        ? { ...chat, message: cleanText, time: "сейчас" }
        : chat
    ));

    setMessageText("");
    setShowStickers(false);
  };

  const startCall = (contact, type = "audio") => {
    setCallTarget(contact);
    setCallType(type);
  };

  const contacts = chats.filter(
    chat => chat.id !== "3" && chat.id !== "5"
  );

  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderTopBar = () => (
    <View style={styles.topBar}>
      <View style={styles.topBrand}>
        <Text style={styles.brandSmall}>❄ FREEZER</Text>
        <Text style={styles.verified}>✦</Text>
      </View>
      <TouchableOpacity onPress={openMenu} style={styles.topIcon}>
        <Text style={styles.topIconText}>⋮</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.brand}>❄ FREEZER</Text>
        <ActivityIndicator color={PURPLE} size="large" />
      </View>
    );
  }

  if (!user) {
    return (
      <KeyboardAvoidingView
        style={styles.authScreen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <StatusBar barStyle="light-content" />

        <ScrollView contentContainerStyle={styles.authContent}>
          <View style={styles.mascotCircle}>
            <Text style={{ fontSize: 58 }}>🐈‍⬛</Text>
          </View>

          <Text style={styles.brand}>FREEZER</Text>
          <Text style={styles.tagline}>ТВОЁ ОБЩЕНИЕ. ТВОЙ МИР.</Text>

          <View style={styles.authCard}>
            <Text style={styles.authTitle}>
              {authMode === "register"
                ? "Создать аккаунт"
                : authMode === "reset"
                ? "Восстановление"
                : "С возвращением"}
            </Text>

            {authMode === "register" && (
              <TextInput
                style={styles.input}
                placeholder="Твоё имя"
                placeholderTextColor={MUTED}
                value={name}
                onChangeText={setName}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Электронная почта"
              placeholderTextColor={MUTED}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            {authMode !== "reset" && (
              <TextInput
                style={styles.input}
                placeholder="Пароль"
                placeholderTextColor={MUTED}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            )}

            {authMode === "register" && (
              <TextInput
                style={styles.input}
                placeholder="Повтори пароль"
                placeholderTextColor={MUTED}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            )}

            {!!authMessage && (
              <Text style={styles.authMessage}>{authMessage}</Text>
            )}

            <TouchableOpacity
              style={styles.primaryButton}
              disabled={authLoading}
              onPress={
                authMode === "register"
                  ? register
                  : authMode === "reset"
                  ? resetPassword
                  : login
              }
            >
              {authLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.primaryButtonText}>
                    {authMode === "register"
                      ? "Зарегистрироваться"
                      : authMode === "reset"
                      ? "Отправить письмо"
                      : "Войти"}
                  </Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              setAuthMessage("");
              setAuthMode(authMode === "register" ? "login" : "register");
            }}>
              <Text style={styles.authLink}>
                {authMode === "register"
                  ? "Уже есть аккаунт? Войти"
                  : "Нет аккаунта? Создать"}
              </Text>
            </TouchableOpacity>

            {authMode === "login" && (
              <TouchableOpacity onPress={() => {
                setAuthMessage("");
                setAuthMode("reset");
              }}>
                <Text style={styles.authLink}>Забыли пароль?</Text>
              </TouchableOpacity>
            )}

            {authMode === "reset" && (
              <TouchableOpacity onPress={() => setAuthMode("login")}>
                <Text style={styles.authLink}>Назад ко входу</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.footer}>PRIVATE MESSENGER</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  if (callTarget) {
    return (
      <View style={styles.callScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.callGlow} />

        <Avatar emoji={callTarget.avatar} size={116} online />

        <Text style={styles.callName}>{callTarget.name}</Text>
        <Text style={styles.callStatus}>
          {callType === "video" ? "Видеозвонок" : "Вызов"} • ожидание ответа
        </Text>

        <View style={styles.callControls}>
          <View style={styles.callControl}>
            <Text style={styles.callControlIcon}>🔊</Text>
            <Text style={styles.callControlText}>Динамик</Text>
          </View>
          <View style={styles.callControl}>
            <Text style={styles.callControlIcon}>🎙️</Text>
            <Text style={styles.callControlText}>Микрофон</Text>
          </View>
          <View style={styles.callControl}>
            <Text style={styles.callControlIcon}>📹</Text>
            <Text style={styles.callControlText}>Видео</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.hangup}
          onPress={() => setCallTarget(null)}
        >
          <Text style={{ fontSize: 30 }}>📞</Text>
        </TouchableOpacity>

        <Text style={styles.callHint}>
          Демонстрационный экран. Реальные звонки пока не подключены.
        </Text>
      </View>
    );
  }

  const renderChat = () => (
    <View style={styles.flex}>
      {renderTopBar()}

      <TextInput
        style={styles.search}
        placeholder="⌕  Поиск"
        placeholderTextColor={MUTED}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filters}>
        {["Все", "Личные", "Группы", "Каналы"].map((item, index) => (
          <View
            key={item}
            style={[
              styles.filterChip,
              index === 0 && styles.filterActive
            ]}
          >
            <Text style={[
              styles.filterText,
              index === 0 && styles.filterTextActive
            ]}>
              {item}
            </Text>
          </View>
        ))}
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatRow}
            onPress={() => {
              setSelectedChat(item);
              setSearch("");
            }}
          >
            <Avatar emoji={item.avatar} online={item.online} />

            <View style={styles.chatInfo}>
              <View style={styles.chatTitleLine}>
                <Text style={styles.chatName}>{item.name}</Text>
                <Text style={styles.chatTime}>{item.time}</Text>
              </View>

              <View style={styles.chatTitleLine}>
                <Text style={styles.chatPreview} numberOfLines={1}>
                  {item.message}
                </Text>

                {item.unread > 0 && (
                  <View style={styles.unread}>
                    <Text style={styles.unreadText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Ничего не найдено</Text>
        }
      />
    </View>
  );

  const renderConversation = () => {
    const chatMessages = messages[selectedChat.id] || [];

    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={8}
      >
        <View style={styles.conversationHeader}>
          <TouchableOpacity onPress={() => setSelectedChat(null)}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>

          <Avatar
            emoji={selectedChat.avatar}
            size={42}
            online={selectedChat.online}
          />

          <View style={styles.conversationPerson}>
            <Text style={styles.chatName}>{selectedChat.name}</Text>
            <Text style={styles.onlineText}>
              {selectedChat.online ? "в сети" : "был(а) недавно"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.headerAction}
            onPress={() => startCall(selectedChat, "audio")}
          >
            <Text style={styles.actionEmoji}>📞</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerAction}
            onPress={() => startCall(selectedChat, "video")}
          >
            <Text style={styles.actionEmoji}>📹</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={openMenu}>
            <Text style={styles.topIconText}>⋮</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.messageArea}
          contentContainerStyle={{ padding: 14, paddingBottom: 20 }}
        >
          {chatMessages.map(message => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.mine ? styles.myBubble : styles.theirBubble
              ]}
            >
              <Text style={styles.messageText}>{message.text}</Text>
              <Text style={styles.messageTime}>
                {message.time} {message.mine ? "✓✓" : ""}
              </Text>
            </View>
          ))}

          <View style={styles.bigSticker}>
            <Text style={{ fontSize: 82 }}>😻</Text>
            <Text style={styles.stickerCaption}>FREEZER CAT 💜</Text>
          </View>
        </ScrollView>

        {showStickers && (
          <Animated.View style={[
            styles.stickerPanel,
            {
              opacity: stickerAnim,
              transform: [{
                translateY: stickerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [90, 0]
                })
              }]
            }
          ]}>
            <View style={styles.stickerPanelHeader}>
              <Text style={styles.stickerPanelTitle}>Стикеры FREEZER</Text>
              <TouchableOpacity onPress={toggleStickers}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.stickerGrid}>
              {stickerSet.map(sticker => (
                <TouchableOpacity
                  key={sticker.title}
                  style={styles.stickerItem}
                  onPress={() => sendMessage(sticker.face)}
                >
                  <Text style={styles.stickerEmoji}>{sticker.face}</Text>
                  <Text style={styles.stickerName}>{sticker.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        <View style={styles.composer}>
          <TouchableOpacity
            style={styles.composerIcon}
            onPress={toggleStickers}
          >
            <Text style={{ fontSize: 24 }}>😊</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.messageInput}
            placeholder="Сообщение..."
            placeholderTextColor={MUTED}
            value={messageText}
            onChangeText={setMessageText}
            multiline
          />

          <TouchableOpacity
            style={styles.sendButton}
            onPress={() => sendMessage()}
          >
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  };

  const renderContacts = () => (
    <View style={styles.flex}>
      {renderTopBar()}
      <Text style={styles.sectionTitle}>Контакты</Text>

      <TextInput
        style={styles.search}
        placeholder="⌕  Поиск контактов"
        placeholderTextColor={MUTED}
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredContacts}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatRow}
            onPress={() => {
              setSelectedChat(item);
              setTab("Чаты");
            }}
          >
            <Avatar emoji={item.avatar} online={item.online} />
            <View style={styles.chatInfo}>
              <Text style={styles.chatName}>{item.name}</Text>
              <Text style={styles.onlineText}>
                {item.online ? "В сети" : "Не в сети"}
              </Text>
            </View>
            <Text style={styles.actionEmoji}>›</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  const renderCalls = () => (
    <View style={styles.flex}>
      {renderTopBar()}
      <Text style={styles.sectionTitle}>Звонки</Text>
      <Text style={styles.subtitle}>Быстрый вызов контактов</Text>

      {contacts.map(contact => (
        <View style={styles.chatRow} key={contact.id}>
          <Avatar emoji={contact.avatar} online={contact.online} />
          <View style={styles.chatInfo}>
            <Text style={styles.chatName}>{contact.name}</Text>
            <Text style={styles.onlineText}>Доступен для вызова</Text>
          </View>
          <TouchableOpacity
            style={styles.callSmallButton}
            onPress={() => startCall(contact, "audio")}
          >
            <Text style={{ fontSize: 20 }}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.callSmallButton}
            onPress={() => startCall(contact, "video")}
          >
            <Text style={{ fontSize: 20 }}>📹</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderProfile = () => (
    <View style={styles.flex}>
      {renderTopBar()}
      <ScrollView contentContainerStyle={styles.profileContent}>
        <View style={styles.profileAvatar}>
          <Text style={{ fontSize: 68 }}>🐈‍⬛</Text>
        </View>

        <Text style={styles.profileName}>{profileName}</Text>
        <Text style={styles.profileEmail}>{user.email}</Text>

        <View style={styles.profileCard}>
          <Text style={styles.profileLabel}>Имя пользователя</Text>
          <TextInput
            style={styles.profileInput}
            value={profileName}
            onChangeText={setProfileName}
            placeholder="Твоё имя"
            placeholderTextColor={MUTED}
          />
        </View>

        <View style={styles.profileCard}>
          <Text style={styles.profileLabel}>Электронная почта</Text>
          <Text style={styles.profileValue}>{user.email}</Text>
        </View>

        <View style={styles.profileCard}>
          <Text style={styles.profileLabel}>О приложении</Text>
          <Text style={styles.profileValue}>FREEZER Messenger 💜</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={logout}>
          <Text style={styles.primaryButtonText}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  const renderCurrentScreen = () => {
    if (selectedChat) return renderConversation();
    if (tab === "Чаты") return renderChat();
    if (tab === "Контакты") return renderContacts();
    if (tab === "Звонки") return renderCalls();
    if (tab === "Профиль") return renderProfile();
    return renderChat();
  };

  return (
    <View style={styles.app}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <Animated.View
        style={[
          styles.flex,
          { transform: [{ scale: tabAnim }] }
        ]}
      >
        {renderCurrentScreen()}
      </Animated.View>

      {!selectedChat && (
        <View style={styles.bottomBar}>
          {[
            { name: "Чаты", icon: "💬" },
            { name: "Контакты", icon: "👥" },
            { name: "Звонки", icon: "📞" },
            { name: "Профиль", icon: "👤" }
          ].map(item => (
            <TouchableOpacity
              key={item.name}
              style={styles.tabButton}
              onPress={() => switchTab(item.name)}
            >
              <Text style={[
                styles.tabIcon,
                tab === item.name && styles.activeTabIcon
              ]}>
                {item.icon}
              </Text>
              <Text style={[
                styles.tabText,
                tab === item.name && styles.activeTabText
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <TouchableOpacity
          style={styles.menuBackdrop}
          activeOpacity={1}
          onPress={closeMenu}
        >
          <Animated.View
            style={[
              styles.menuCard,
              {
                opacity: menuAnim,
                transform: [{
                  scale: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1]
                  })
                }]
              }
            ]}
          >
            <Text style={styles.menuTitle}>FREEZER MENU</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                closeMenu();
                switchTab("Профиль");
              }}
            >
              <Text style={styles.menuText}>👤  Профиль</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                closeMenu();
                switchTab("Контакты");
              }}
            >
              <Text style={styles.menuText}>👥  Контакты</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={logout}>
              <Text style={[styles.menuText, { color: "#FF6B85" }]}>
                ↪  Выйти
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: BG },
  flex: { flex: 1 },

  loadingScreen: {
    flex: 1, backgroundColor: BG,
    alignItems: "center", justifyContent: "center", gap: 25
  },
  authScreen: { flex: 1, backgroundColor: BG },
  authContent: {
    flexGrow: 1, justifyContent: "center", alignItems: "center",
    padding: 24, paddingTop: 50, paddingBottom: 40
  },
  mascotCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: "#211536", borderWidth: 2, borderColor: PURPLE,
    alignItems: "center", justifyContent: "center", marginBottom: 18
  },
  brand: {
    color: "#FFFFFF", fontSize: 34,
    fontWeight: "900", letterSpacing: 5
  },
  tagline: {
    color: PURPLE, fontSize: 10, letterSpacing: 3,
    marginTop: 8, marginBottom: 35
  },
  authCard: {
    width: "100%", maxWidth: 430, backgroundColor: PANEL,
    borderRadius: 22, padding: 22,
    borderWidth: 1, borderColor: "#302344"
  },
  authTitle: {
    color: "#FFFFFF", fontSize: 23,
    fontWeight: "800", marginBottom: 22, textAlign: "center"
  },
  input: {
    backgroundColor: "#0E0B17", borderRadius: 12,
    padding: 15, color: "#FFFFFF", marginBottom: 13,
    borderWidth: 1, borderColor: "#302344"
  },
  authMessage: {
    color: "#C9A9FF", textAlign: "center", marginVertical: 10
  },
  primaryButton: {
    backgroundColor: PURPLE, borderRadius: 13,
    padding: 16, alignItems: "center", marginTop: 10
  },
  primaryButtonText: {
    color: "#FFFFFF", fontSize: 15, fontWeight: "800"
  },
  authLink: {
    color: "#B78CFF", textAlign: "center", marginTop: 18, fontSize: 13
  },
  footer: {
    color: "#5F566D", fontSize: 10,
    letterSpacing: 4, marginTop: 30
  },
  topBar: {
    height: 62, paddingHorizontal: 19,
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1, borderBottomColor: "#241D30"
  },
  topBrand: { flexDirection: "row", alignItems: "center" },
  brandSmall: {
    color: "#FFFFFF", fontSize: 20,
    fontWeight: "900", letterSpacing: 2
  },
  verified: { color: PURPLE, marginLeft: 7, fontSize: 19 },
  topIcon: {
    width: 38, height: 38,
    alignItems: "center", justifyContent: "center"
  },
  topIconText: { color: "#FFFFFF", fontSize: 28 },

  search: {
    backgroundColor: "rgba(35, 25, 52, 0.72)",
    color: "#FFFFFF",
    borderRadius: 13,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(183, 140, 255, 0.20)"
  },

  filters: { flexDirection: "row", paddingHorizontal: 12, marginBottom: 8 },
  filterChip: {
    paddingVertical: 8, paddingHorizontal: 13,
    borderRadius: 18, marginHorizontal: 3, backgroundColor: PANEL
  },
  filterActive: { backgroundColor: "#452078" },
  filterText: { color: MUTED, fontSize: 12 },
  filterTextActive: { color: "#FFFFFF", fontWeight: "700" },
  avatar: {
    backgroundColor: "#281B3D", borderWidth: 1,
    borderColor: "#55358A", alignItems: "center", justifyContent: "center"
  },
  onlineDot: {
    position: "absolute", right: 0, bottom: 0,
    width: 13, height: 13, borderRadius: 7,
    backgroundColor: "#36D98B", borderWidth: 2, borderColor: BG
  },
  chatRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 17, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: "#201A2B"
  },
  chatInfo: { flex: 1, marginLeft: 13 },
  chatTitleLine: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 5
  },
  chatName: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  chatTime: { color: MUTED, fontSize: 10 },
  chatPreview: { color: MUTED, fontSize: 12, flex: 1, marginRight: 8 },
  unread: {
    backgroundColor: PURPLE, borderRadius: 12,
    minWidth: 21, height: 21, alignItems: "center", justifyContent: "center"
  },
  unreadText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  empty: { color: MUTED, textAlign: "center", marginTop: 35 },

  bottomBar: {
    flexDirection: "row",
    backgroundColor: "rgba(22, 15, 35, 0.94)",
    borderTopWidth: 1,
    borderTopColor: "rgba(183, 140, 255, 0.28)",
    shadowColor: "#873BFF",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 22 : 10
  },

  tabButton: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabIcon: { fontSize: 21, opacity: 0.55 },
  activeTabIcon: { opacity: 1 },
  tabText: { color: MUTED, fontSize: 10, marginTop: 4 },
  activeTabText: { color: "#B78CFF", fontWeight: "800" },

  conversationHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(24, 17, 38, 0.92)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(183, 140, 255, 0.24)",
    gap: 9,
    shadowColor: "#873BFF",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6
  },

  backArrow: { color: "#FFFFFF", fontSize: 36, marginRight: 4 },
  conversationPerson: { flex: 1 },
  onlineText: { color: "#8E849D", fontSize: 11, marginTop: 3 },
  headerAction: { padding: 5 },
  actionEmoji: { fontSize: 21 },
  messageArea: { flex: 1 },
  messageBubble: {
    maxWidth: "82%", paddingHorizontal: 13,
    paddingVertical: 10, borderRadius: 16, marginBottom: 10
  },
  myBubble: {
    backgroundColor: "#583092", alignSelf: "flex-end",
    borderBottomRightRadius: 4
  },
  theirBubble: {
    backgroundColor: "rgba(42, 31, 58, 0.88)",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(183, 140, 255, 0.16)",
    borderBottomLeftRadius: 4
  },
  messageText: { color: "#FFFFFF", fontSize: 15 },
  messageTime: {
    color: "#C7B4E0", fontSize: 9,
    textAlign: "right", marginTop: 5
  },
  bigSticker: { alignItems: "center", marginVertical: 22 },
  stickerCaption: {
    color: "#B78CFF", fontWeight: "900",
    letterSpacing: 2, marginTop: 6
  },

  composer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(25, 18, 39, 0.94)",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(183, 140, 255, 0.24)",
    gap: 8,
    shadowColor: "#873BFF",
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 8
  },

  composerIcon: { padding: 5 },
  messageInput: {
    flex: 1, backgroundColor: "#0C0913", borderRadius: 18,
    color: "#FFFFFF", paddingHorizontal: 14,
    paddingVertical: 10, maxHeight: 100
  },
  sendButton: {
    width: 42, height: 42, backgroundColor: PURPLE,
    borderRadius: 22, alignItems: "center", justifyContent: "center"
  },
  sendText: { color: "#FFFFFF", fontSize: 21, fontWeight: "900" },

  stickerPanel: {
    backgroundColor: "rgba(29, 20, 45, 0.96)",
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(183, 140, 255, 0.35)",
    elevation: 10
  },

  stickerPanelHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12
  },
  stickerPanelTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  closeText: { color: "#FFFFFF", fontSize: 21 },
  stickerGrid: {
    flexDirection: "row", flexWrap: "wrap", justifyContent: "space-around"
  },
  stickerItem: { width: "24%", alignItems: "center", paddingVertical: 9 },
  stickerEmoji: { fontSize: 34 },
  stickerName: {
    color: MUTED, fontSize: 9, textAlign: "center", marginTop: 5
  },
  sectionTitle: {
    color: "#FFFFFF", fontSize: 25, fontWeight: "900",
    marginHorizontal: 18, marginTop: 20, marginBottom: 8
  },
  subtitle: { color: MUTED, marginHorizontal: 18, marginBottom: 15 },
  callSmallButton: { padding: 7 },
  profileContent: { alignItems: "center", padding: 22 },
  profileAvatar: {
    width: 125, height: 125, borderRadius: 65,
    backgroundColor: "#281B3D", borderWidth: 2, borderColor: PURPLE,
    alignItems: "center", justifyContent: "center", marginTop: 25
  },
  profileName: {
    color: "#FFFFFF", fontSize: 24, fontWeight: "900", marginTop: 15
  },
  profileEmail: {
    color: MUTED, marginTop: 5, marginBottom: 25
  },

  profileCard: {
    width: "100%",
    backgroundColor: "rgba(35, 25, 52, 0.78)",
    borderWidth: 1,
    borderColor: "rgba(183, 140, 255, 0.20)",
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#873BFF",
    shadowOpacity: 0.10,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4
  },

  profileLabel: { color: MUTED, fontSize: 11, marginBottom: 7 },
  profileValue: { color: "#FFFFFF", fontSize: 14 },
  profileInput: { color: "#FFFFFF", fontSize: 15, padding: 0 },
  callScreen: {
    flex: 1, backgroundColor: "#100B1C",
    alignItems: "center", justifyContent: "center", padding: 25
  },
  callGlow: {
    position: "absolute", width: 300, height: 300,
    borderRadius: 150, backgroundColor: "#271344", opacity: 0.65
  },
  callName: {
    color: "#FFFFFF", fontSize: 28, fontWeight: "900", marginTop: 25
  },
  callStatus: { color: "#B8A5D0", marginTop: 8 },
  callControls: {
    flexDirection: "row", justifyContent: "space-around",
    width: "100%", marginTop: 65
  },
  callControl: {
    alignItems: "center", backgroundColor: "#292039",
    borderRadius: 18, padding: 14
  },
  callControlIcon: { fontSize: 25 },
  callControlText: { color: "#FFFFFF", fontSize: 10, marginTop: 6 },
  hangup: {
    width: 70, height: 70, borderRadius: 40,
    backgroundColor: "#E64766", alignItems: "center",
    justifyContent: "center", marginTop: 55,
    transform: [{ rotate: "135deg" }]
  },
  callHint: {
    color: "#92869F", fontSize: 11,
    textAlign: "center", marginTop: 25
  },
  menuBackdrop: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "flex-end", paddingTop: 55, paddingRight: 13
  },

  menuCard: {
    width: 220,
    backgroundColor: "rgba(39, 27, 58, 0.97)",
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: "rgba(183, 140, 255, 0.42)",
    shadowColor: "#873BFF",
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 14
  },

  menuTitle: {
    color: "#B78CFF", fontWeight: "900",
    letterSpacing: 2, marginBottom: 10, fontSize: 12
  },
  menuItem: {
    paddingVertical: 13, borderTopWidth: 1,
    borderTopColor: "#392A4C"
  },
  menuText: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" }
});
