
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

  // FREEZER PROFILE
  const [profileName, setProfileName] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🐈‍⬛");
  const [bannerIndex, setBannerIndex] = useState(0);
  const [editingProfile, setEditingProfile] = useState(false);

  const menuAnim = useRef(new Animated.Value(0)).current;
  const stickerAnim = useRef(new Animated.Value(0)).current;
  const tabAnim = useRef(new Animated.Value(1)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;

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

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(bannerAnim, {
          toValue: 1,
          duration: 3500,
          useNativeDriver: true
        }),
        Animated.timing(bannerAnim, {
          toValue: 0,
          duration: 3500,
          useNativeDriver: true
        })
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [bannerAnim]);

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
          <Animated.View
            style={[
              styles.stickerPanel,
              {
                opacity: stickerAnim,
                transform: [
                  {
                    translateY: stickerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0]
                    })
                  }
                ]
              }
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {stickerSet.map((sticker, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.stickerButton}
                  onPress={() => {
                    setShowStickers(false);
                  }}
                >
                  <Text style={styles.stickerText}>{sticker}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        <View style={styles.composer}>
          <TouchableOpacity onPress={() => setShowStickers(!showStickers)}>
            <Text style={styles.topIconText}>☺</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.messageInput}
            placeholder="Сообщение..."
            placeholderTextColor={MUTED}
            value={messageText}
            onChangeText={setMessageText}
          />

          <TouchableOpacity
            onPress={() => {
              if (!messageText.trim()) return;

              setChatMessages(previous => [
                ...previous,
                {
                  id: String(Date.now()),
                  text: messageText.trim(),
                  time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  }),
                  mine: true
                }
              ]);

              setMessageText("");
            }}
          >
            <Text style={styles.sendButton}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {screen === "chats" && renderChats()}
      {screen === "conversation" && renderConversation()}
      {screen === "contacts" && renderContacts()}
      {screen === "calls" && renderCalls()}
      {screen === "profile" && renderProfile()}

      <View style={styles.bottomBar}>
        {[
          ["chats", "Чаты", "▣"],
          ["contacts", "Контакты", "♙"],
          ["calls", "Звонки", "⌕"],
          ["profile", "Профиль", "●"]
        ].map(([key, label, symbol]) => (
          <TouchableOpacity
            key={key}
            style={styles.tabButton}
            onPress={() => setScreen(key)}
          >
            <Text style={[
              styles.tabIcon,
              screen === key && styles.activeTab
            ]}>
              {symbol}
            </Text>
            <Text style={[
              styles.tabLabel,
              screen === key && styles.activeTab
            ]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuCard}>
            <TouchableOpacity onPress={() => setShowMenu(false)}>
              <Text style={styles.menuText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
          }
                    
