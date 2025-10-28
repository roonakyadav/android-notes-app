import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Animated,
  Alert,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import * as LocalAuthentication from "expo-local-authentication";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { saveNote, getNotes } from "../storage/storage";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { summarizeNote } from "../utils/aiSummarizer";

export default function NoteViewScreen({ route, navigation }) {
  const { note: initialNote } = route.params;
  const isFocused = useIsFocused();

  const [currentNote, setCurrentNote] = useState(initialNote);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(!initialNote.locked);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAuthFailModal, setShowAuthFailModal] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [selectedFont, setSelectedFont] = useState(
    currentNote.fontStyle || "serif",
  );
  const [selectedColor, setSelectedColor] = useState(
    currentNote.backgroundColor || "#FFFFFF",
  );
  const [menuExpanded, setMenuExpanded] = useState(false);
  const [summaryModalVisible, setSummaryModalVisible] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const animation = useRef(new Animated.Value(0)).current;

  const toggleMenu = () => {
    setMenuExpanded(!menuExpanded);
    Animated.timing(animation, {
      toValue: !menuExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const pinToggle = async () => {
    const updated = {
      ...currentNote,
      pinned: !currentNote.pinned,
      modifiedAt: new Date().toISOString(),
    };
    await saveNote(updated);
    setCurrentNote(updated);
    setToastMessage(updated.pinned ? "Note pinned" : "Note unpinned");
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString();
  };

  const handleUnlockAttempt = async () => {
    const auth = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock Note",
      fallbackLabel: "Enter Passcode",
    });
    if (auth.success) {
      setIsUnlocked(true);
    } else {
      setShowAuthFailModal(true);
      setTimeout(() => setShowAuthFailModal(false), 2000);
    }
  };

  const handleLockToggle = async () => {
    if (currentNote.locked) {
      // removing lock, first authenticate
      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock Note",
        fallbackLabel: "Enter Passcode",
      });
      if (!auth.success) {
        setShowAuthFailModal(true);
        setTimeout(() => setShowAuthFailModal(false), 2000);
        return;
      }
      // then show confirmation
      setShowConfirmModal(true);
    } else {
      // adding lock
      performLockToggle(true);
    }
  };

  const performLockToggle = async (newLocked) => {
    const updatedNote = { ...currentNote, locked: newLocked };
    await saveNote(updatedNote);
    setCurrentNote(updatedNote);
    setToastMessage(
      newLocked ? "Note locked." : "🔓 Lock removed successfully",
    );
    setToastVisible(true);
  };

  const confirmRemoveLock = () => {
    setShowConfirmModal(false);
    performLockToggle(false);
  };

  const toggleCheck = async (index) => {
    const newChecked = [...currentNote.checkedItems];
    newChecked[index] = !(newChecked[index] || false);
    const updated = {
      ...currentNote,
      checkedItems: newChecked,
      modifiedAt: new Date().toISOString(),
    };
    await saveNote(updated);
    setCurrentNote(updated);
  };

  const hideToast = () => setToastVisible(false);

  const fontOptions = [
    { key: "serif", label: "Serif" },
    { key: "sans-serif", label: "Sans-serif" },
    { key: "monospace", label: "Monospace" },
    { key: "cursive", label: "Cursive" },
    { key: "fantasy", label: "Fantasy" },
  ];

  const colorOptions = [
    "#FFFDF2",
    "#F9FAF7",
    "#E3F2FD",
    "#F1FFF5",
    "#FFEFF5",
    "#F3E8FF",
    "#E8F5E9",
    "#FFFDE7",
    "#FFF3E0",
    "#F5F5F5",
    "#EAF4FB",
    "#EDF7FF",
    "#FAF3E0",
    "#E0F7FA",
    "#F9EAFB",
    "#FFEAE8",
    "#E9FBEA",
  ];

  const handleExportPDF = async () => {
    try {
      let contentHtml;
      if (currentNote.checklistMode) {
        const lines = currentNote.content.split("\n");
        const list = lines
          .map(
            (line, i) =>
              `<li style="text-decoration-line:${currentNote.checkedItems[i] ? "line-through" : "none"}; color:${currentNote.checkedItems[i] ? "#888" : "#000"};">${line}</li>`,
          )
          .join("");
        contentHtml = `<ul>${list}</ul>`;
      } else {
        contentHtml = `<div>${currentNote.content ? currentNote.content.replace(/\n/g, "<br>") : ""}</div>`;
      }
      const html = `
                <html>
                    <head>
                        <style>
                            body {
                                background-color: ${currentNote.backgroundColor || "#fffdf2"};
                                font-family: '${currentNote.fontStyle || "serif"}';
                                color: #000000;
                                padding: 24px;
                                line-height: 1.6;
                                font-size: 16px;
                                width: 600px;
                            }
                            h1 { font-size: 22px; margin-bottom: 12px; }
                            ul { padding-left: 20px; }
                        </style>
                    </head>
                    <body>
                        <h1>${currentNote.title || ""}</h1>
                        ${currentNote.tags && currentNote.tags.length > 0 ? `<div style="margin-bottom: 12px; color: #007bff;">#${currentNote.tags.join(" #")}</div>` : ""}
                        ${contentHtml}
                    </body>
                </html>`;
      const sanitizedTitle = currentNote.title
        ? currentNote.title.replace(/[^a-zA-Z0-9]/g, "_")
        : "Note";
      const fileName = `${sanitizedTitle}.pdf`;
      const { uri } = await Print.printToFileAsync({ html, fileName });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share or Save PDF",
      });
      setToastMessage("Note exported as PDF");
      setToastVisible(true);
    } catch (err) {
      console.error("PDF Export failed:", err);
      setToastMessage("Error exporting PDF");
      setToastVisible(true);
    }
  };



  const handleSaveCustomization = async () => {
    const updatedNote = {
      ...currentNote,
      fontStyle: selectedFont,
      backgroundColor: selectedColor,
    };
    await saveNote(updatedNote);
    setCurrentNote(updatedNote);
    setToastMessage("Customization saved!");
    setToastVisible(true);
    setShowCustomizer(false);
  };

  const handleSummarize = async () => {
    try {
      const summary = await summarizeNote(currentNote.content);
      setSummaryText(summary);
      setSummaryModalVisible(true);
    } catch (err) {
      Alert.alert(
        "Summary Error",
        "Unable to summarize the note. Please check your internet connection and API key.",
      );
    }
  };

  const buttons = [
    { icon: "📄", onPress: handleExportPDF },
    { icon: "🎨", onPress: () => setShowCustomizer(true) },
    { icon: "🔒", onPress: handleLockToggle },
    {
      icon: "✏️",
      onPress: () => navigation.navigate("EditNote", { note: currentNote }),
    },
    { icon: "📌", onPress: pinToggle },
    {
      icon: "️🕘",
      onPress: () =>
        navigation.navigate("VersionHistory", { note: currentNote }),
    },
  ];

  // Update selected states when note changes
  useEffect(() => {
    setSelectedFont(currentNote.fontStyle || "serif");
    setSelectedColor(currentNote.backgroundColor || "#FFFFFF");
  }, [currentNote]);

  // Reload note when screen focuses (e.g., after restoring from version history)
  useEffect(() => {
    if (isFocused) {
      const loadCurrentNote = async () => {
        const allNotes = await getNotes();
        const note = allNotes.find((n) => n.id === initialNote.id);
        if (note) {
          setCurrentNote(note);
        }
      };
      loadCurrentNote();
    }
  }, [isFocused, initialNote.id]);

  if (currentNote.locked && !isUnlocked) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleUnlockAttempt}
        style={{
          flex: 1,
          backgroundColor: "white",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 60 }}>🔒</Text>
        <Text
          style={{
            fontSize: 18,
            color: "#007bff",
            marginTop: 10,
            fontWeight: "bold",
          }}
        >
          This note is locked. Tap to unlock.
        </Text>
      </TouchableOpacity>
    );
  }

  const listData = currentNote.checklistMode
    ? currentNote.content
      .split("\n")
      .map((line, index) => ({ type: "checklist", text: line, index }))
    : [{ type: "content", text: currentNote.content }];

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <FlatList
          data={listData}
          keyExtractor={(item, index) => index.toString()}
          ListHeaderComponent={() => (
            <>
              <Text style={styles.title}>{currentNote.title}</Text>
              {currentNote.tags && currentNote.tags.length > 0 && (
                <Text style={styles.tags}>#{currentNote.tags.join(" #")}</Text>
              )}
            </>
          )}
          renderItem={({ item }) => {
            if (item.type === "checklist") {
              const checked = currentNote.checkedItems[item.index] || false;
              return (
                <View style={styles.checklistRow}>
                  <TouchableOpacity onPress={() => toggleCheck(item.index)}>
                    <Text style={styles.checkbox}>{checked ? "☑" : "☐"}</Text>
                  </TouchableOpacity>
                  <Text
                    style={[
                      styles.checklistText,
                      checked && styles.checkedText,
                    ]}
                  >
                    {item.text}
                  </Text>
                </View>
              );
            } else {
              return (
                <Text
                  style={{
                    fontFamily: showCustomizer
                      ? selectedFont
                      : currentNote.fontStyle || "serif",
                    fontSize: 16,
                    color: "#000",
                    lineHeight: 22,
                  }}
                >
                  {item.text}
                </Text>
              );
            }
          }}
          ListFooterComponent={() => (
            <>
              {currentNote.createdAt && (
                <Text style={styles.timestamp}>
                  Created: {formatDate(currentNote.createdAt)}
                </Text>
              )}
              {currentNote.modifiedAt && (
                <Text style={styles.timestamp}>
                  Modified: {formatDate(currentNote.modifiedAt)}
                </Text>
              )}
            </>
          )}
          contentContainerStyle={styles.scrollContainer}
          style={{
            flex: 1,
            backgroundColor: showCustomizer
              ? selectedColor
              : currentNote.backgroundColor || "#ffffff",
          }}
        />
      </View>
      {buttons.map((btn, index) => {
        return (
          <Animated.View
            key={index}
            style={{
              position: "absolute",
              right: 20,
              bottom: 20,
              transform: [
                {
                  translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -(index + 1) * 80],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={[styles.floatingButton, { opacity: animation }]}
              onPress={() => {
                toggleMenu();
                btn.onPress();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.floatingText}>{btn.icon}</Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
      <Animated.View
        style={{
          position: "absolute",
          right: 20,
          bottom: 20,
          width: 56,
          height: 56,
          backgroundColor: "#007bff",
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          elevation: 5,
          zIndex: 10,
          transform: [
            {
              rotate: animation.interpolate({
                inputRange: [0, 1],
                outputRange: ["0deg", "45deg"],
              }),
            },
          ],
        }}
      >
        <TouchableOpacity onPress={toggleMenu} activeOpacity={0.8}>
          <Text style={styles.floatingText}>☰</Text>
        </TouchableOpacity>
      </Animated.View>
      <ConfirmModal
        visible={showConfirmModal}
        title="Remove Lock"
        message="Do you want to remove lock from this note?"
        confirmText="Yes"
        onConfirm={confirmRemoveLock}
        onCancel={() => setShowConfirmModal(false)}
      />
      <Modal visible={showAuthFailModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.authFailModal}>
            <Text style={styles.authFailText}>
              Authentication Failed 😞{"\n"}Please try again to unlock your
              note.
            </Text>
          </View>
        </View>
      </Modal>
      <Modal
        visible={showCustomizer}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCustomizer(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customizerModal}>
            <Text style={styles.modalTitle}>Customize Note</Text>
            <Text style={styles.sectionTitle}>Font Style</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={fontOptions}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.fontOption,
                    selectedFont === item.key && styles.selectedOption,
                  ]}
                  onPress={() => setSelectedFont(item.key)}
                >
                  <Text
                    style={[
                      styles.fontOptionText,
                      selectedFont === item.key && { color: "white" },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <Text style={styles.sectionTitle}>Background Color</Text>
            <View style={styles.colorContainer}>
              {colorOptions.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: color },
                    selectedColor === color && styles.selectedColor,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveCustomization}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        visible={summaryModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSummaryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customizerModal}>
            <Text style={styles.modalTitle}>Note Summary</Text>
            <ScrollView style={{ maxHeight: 200 }}>
              <Text style={{ fontSize: 16, lineHeight: 22, color: "#000" }}>
                {summaryText}
              </Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => setSummaryModalVisible(false)}
            >
              <Text style={styles.saveButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Toast message={toastMessage} visible={toastVisible} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  contentContainer: { flex: 1 },
  scrollContainer: { padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10, color: "#000" },
  tags: { fontSize: 16, color: "#007bff", marginBottom: 20 },
  content: { fontSize: 16, lineHeight: 24, color: "#000" },
  timestamp: { fontSize: 14, color: "#666", marginTop: 20 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center" },
  authFailModal: {
    backgroundColor: "#007bff",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
  },
  authFailText: { color: "white", fontSize: 16, textAlign: "center" },
  floatingButton: {
    backgroundColor: "#007bff",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  floatingText: { fontSize: 22, color: "white" },
  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  checkbox: { fontSize: 20, marginRight: 10 },
  checklistText: { fontSize: 16 },
  checkedText: { textDecorationLine: "line-through", color: "#888" },
  customizerModal: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    maxHeight: "70%",
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#007bff",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  fontOption: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  selectedOption: {
    backgroundColor: "#007bff",
  },
  fontOptionText: {
    fontSize: 14,
  },
  colorContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 20,
  },
  colorCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 5,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  selectedColor: {
    borderColor: "#007bff",
    borderWidth: 3,
  },
  saveButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
