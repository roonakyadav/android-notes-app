import React, { useState, useEffect, useLayoutEffect } from "react";
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import {
  getNotes,
  softDeleteNote,
  restoreNote,
  archiveNote,
  restoreArchivedNote,
} from "../storage/storage";
import { useIsFocused } from "@react-navigation/native";
import SearchBar from "../components/SearchBar";
import TagSelector from "../components/TagSelector";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

export default function NoteListScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [deleteTimeout, setDeleteTimeout] = useState(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [lastAction, setLastAction] = useState(null);
  const isFocused = useIsFocused();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Settings")}
            style={{ marginHorizontal: 5 }}
          >
            <Text style={styles.headerButton}>⚙️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("Archive")}
            style={{ marginHorizontal: 5 }}
          >
            <Text style={styles.headerButton}>📦</Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    loadNotes();
  }, [isFocused]);

  async function loadNotes() {
    let savedNotes = await getNotes();
    if (savedNotes.length === 0) {
      // Create default welcome note
      const defaultNote = {
        id: Date.now(),
        title: "🍎 Welcome to Notes App!",
        content: `Hello! 🎉 Welcome to your personal notes app. Here's how to use it like a pro:

📝 CREATING NOTES
• Tap the "+" button at the bottom to create a new note
• Add a title (required) and write your content
• Long press a note to delete or archive it

🏷️ ORGANIZING NOTES
• **Tags:** Type tags separated by spaces in the editor (e.g., work meeting)
• **Folders:** Choose from General, Work, Personal, Ideas, Study, or Other
• **Pin Important Notes:** Tap the 📌 button to pin to top

🎨 CUSTOMIZING NOTES
• Tap the 🎨 button to change background color and font style
• Try different fonts: Serif, Sans-serif, Monospace, Cursive, Fantasy
• 16 beautiful background colors to choose from

🔒 ADVANCED FEATURES
• **Word Counter:** Check words and characters in real-time while editing
• **Version History:** Tap 🕓 button to see previous saves (up to 5 versions)
• **Lock Notes:** Tap 🔒 to secure sensitive notes with biometric auth
• **Export PDF:** Tap 📄 to share or save notes as PDF files
• **Checklists:** Enable checklist mode for tasks and to-dos

🔍 SEARCH & NAVIGATION
• Use the search bar to find notes by title, content, or tags
• Tap the folder selector to filter by category
• Access Archive (📦) and Trash (🗑️) from the top menu

⚙️ APP SETTINGS
• Open Settings (⚙️) to export/import data backups
• Red Trash button in settings accesses deleted notes

That's it! Start creating your notes now! 📖💡`,
        tags: ["welcome", "tutorial", "guide"],
        folder: "Other",
        reminderTime: null,
        checklistMode: false,
        checkedItems: [],
        backgroundColor: "#E3F2FD", // blue tint
        pinned: false,
      };
      // Save the default note
      await saveNote(defaultNote);
      savedNotes = await getNotes(); // Reload after saving
    }
    const availableNotes = savedNotes.filter((n) => !n.deleted && !n.archived);
    setNotes(availableNotes.sort((a, b) => b.pinned - a.pinned));
  }

  async function handleLongPress(note) {
    setSelectedNote(note);
    setActionModalVisible(true);
  }

  async function confirmDelete(note) {
    await softDeleteNote(note.id);
    loadNotes();
    setLastAction({ type: "delete", id: note.id });
    setToastMessage("Note moved to trash");
    setToastVisible(true);
    const timeout = setTimeout(() => {
      setToastVisible(false);
    }, 5000);
    setDeleteTimeout(timeout);
  }

  async function handleArchive(note) {
    await archiveNote(note.id);
    loadNotes();
    setLastAction({ type: "archive", id: note.id });
    setToastMessage("Note archived");
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 2000);
  }

  async function handleUndo() {
    if (lastAction) {
      if (lastAction.type === "delete") {
        await restoreNote(lastAction.id);
      } else if (lastAction.type === "archive") {
        await restoreArchivedNote(lastAction.id);
      }
      setLastAction(null);
    }
    if (deleteTimeout) {
      clearTimeout(deleteTimeout);
      setDeleteTimeout(null);
    }
    loadNotes();
    setToastVisible(false);
  }

  const allTags = Array.from(
    new Set(notes.flatMap((n) => n.tags || []).filter(Boolean)),
  ); // though now using folders, but keep
  const allFolders = Array.from(
    new Set(notes.map((n) => n.folder).filter(Boolean)),
  );

  const filteredNotes = notes.filter((n) => {
    const matchesQuery =
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content.toLowerCase().includes(query.toLowerCase()) ||
      (n.tags &&
        n.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())));
    const matchesTag = selectedTag
      ? n.tags && n.tags.includes(selectedTag)
      : true;
    const matchesFolder = selectedFolder ? n.folder === selectedFolder : true;
    return matchesQuery && matchesTag && matchesFolder;
  });

  const foldersToShow = ["All", ...allFolders];
  const selectedFold = selectedFolder || "All";
  const tagsToShow = ["All", ...allTags];
  const selected = selectedTag || "All";

  return (
    <View style={styles.container}>
      <SearchBar query={query} setQuery={setQuery} />

      {allFolders.length > 0 && (
        <TagSelector
          tags={foldersToShow}
          selectedTag={selectedFold}
          onSelect={(tag) =>
            setSelectedFolder(
              tag === "All" ? "" : tag === selectedFold ? "" : tag,
            )
          }
        />
      )}

      {filteredNotes.length === 0 ? (
        <Text style={styles.empty}>No notes found</Text>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.note,
                {
                  backgroundColor: item.backgroundColor || "#ffffff",
                  borderLeftWidth: item.fontStyle ? 3 : 0,
                  borderLeftColor: "#007bff",
                },
              ]}
              onPress={() => navigation.navigate("ViewNote", { note: item })}
              onLongPress={() => handleLongPress(item)}
            >
              <View style={styles.titleContainer}>
                {item.pinned && <Text style={styles.pinIcon}>📌</Text>}
                <Text
                  style={[
                    styles.title,
                    {
                      fontFamily: item.fontStyle || "system",
                      color: "#000",
                    },
                  ]}
                >
                  {item.title}
                </Text>
              </View>
              {item.tags && item.tags.length > 0 && (
                <Text style={[styles.tags, { color: "#007bff" }]}>
                  #{item.tags.join(" #")}
                </Text>
              )}
              <Text
                style={{
                  color: "#333",
                  fontFamily: item.fontStyle || "system",
                }}
                numberOfLines={2}
              >
                {item.content}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("EditNote")}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => {
          setToastVisible(false);
        }}
        onUndo={handleUndo}
      />

      <Modal
        visible={actionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.actionModal}>
            <Text style={styles.modalTitle}>Choose Action</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setActionModalVisible(false);
                confirmDelete(selectedNote);
              }}
            >
              <Text style={styles.modalButtonTextDanger}>🗑️ Move to Trash</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setActionModalVisible(false);
                handleArchive(selectedNote);
              }}
            >
              <Text style={styles.modalButtonText}>📦 Archive Note</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setActionModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 10 },
  headerButton: { fontSize: 24, color: "#000" },
  note: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
  },
  titleContainer: { flexDirection: "row", alignItems: "center" },
  title: { fontWeight: "bold", fontSize: 16, color: "#000" },
  pinIcon: { fontSize: 16, marginRight: 5 },
  tags: { color: "#007bff" },
  addButton: {
    backgroundColor: "#007bff",
    width: 60,
    height: 60,
    borderRadius: 30,
    position: "absolute",
    right: 20,
    bottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: "#fff", fontSize: 30, lineHeight: 30 },
  empty: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#000" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  actionModal: {
    backgroundColor: "#fffdf2",
    padding: 20,
    borderRadius: 15,
    width: "80%",
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#007bff",
  },
  modalButton: {
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  modalButtonTextDanger: { fontSize: 16, color: "#d9534f" },
  modalButtonText: { fontSize: 16, color: "#007bff" },
  modalCancelText: { fontSize: 16, color: "#007bff", textAlign: "center" },
});
