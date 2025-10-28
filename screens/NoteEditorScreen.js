import React, { useState, useLayoutEffect } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Button,
  Alert,
  TouchableOpacity,
  Text,
  ScrollView,
  Modal,
  FlatList,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { saveNote } from "../storage/storage";

export default function NoteEditorScreen({ route, navigation }) {
  const note = route.params?.note;
  const [title, setTitle] = useState(note ? note.title : "");
  const [content, setContent] = useState(note ? note.content : "");
  const [tags, setTags] = useState(note ? note.tags : []);
  const [selectedColor, setSelectedColor] = useState(
    note ? note.backgroundColor : "#FFFFFF",
  );
  const folders = ["General", "Work", "Personal", "Ideas", "Study", "Other"];
  const [folder, setFolder] = useState(note ? note.folder : "General");
  const [checklistMode, setChecklistMode] = useState(
    note ? note.checklistMode : false,
  );
  const [checkedItems, setCheckedItems] = useState(
    note ? note.checkedItems : [],
  );
  const [showFolderPicker, setShowFolderPicker] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => <Button title="Save" onPress={handleSave} />,
    });
  }, [title, content, tags, folder, checklistMode]);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Error", "Title cannot be empty.");
      return;
    }
    const updatedNote = await saveNote({
      id: note ? note.id : Date.now(),
      title: title.trim(),
      content,
      tags,
      folder,
      reminderTime: null,
      checklistMode,
      checkedItems: checklistMode ? checkedItems : [],
    });
    navigation.navigate("Notes", { refresh: true });
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 74 : 88}
    >
      <ScrollView style={styles.container}>
        <TextInput
          style={styles.title}
          placeholder="Title"
          value={title}
          onChangeText={setTitle}
        />
        <View style={styles.folderSection}>
          <TouchableOpacity
            style={styles.folderPicker}
            onPress={() => setShowFolderPicker(true)}
          >
            <Text style={styles.folderText}>Folder: {folder}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.tagsSection}>
          <Text style={styles.tagsLabel}>Tags:</Text>
          <TextInput
            style={styles.tagInput}
            placeholder="Tags (space separated)"
            value={tags.join(" ")}
            onChangeText={(text) => {
              const newTags = text
                .split(/\s+/)
                .map((t) => t.trim())
                .filter(Boolean);
              setTags(newTags);
            }}
          />
        </View>
        <View style={styles.checklistSection}>
          <Text style={styles.checklistLabel}>Checklist Mode</Text>
          <Switch value={checklistMode} onValueChange={setChecklistMode} />
        </View>
        <TextInput
          style={styles.content}
          placeholder="Write your note..."
          value={content}
          onChangeText={setContent}
          multiline
        />
        <Text style={styles.counter}>
          Words: {content.trim().split(/\s+/).filter(Boolean).length} Characters:{" "}
          {content.length}
        </Text>
        <Modal
          visible={showFolderPicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowFolderPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.pickerModal}>
              <Text style={styles.modalTitle}>Select Folder</Text>
              <FlatList
                data={folders}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.pickerItem,
                      folder === item && styles.selectedPickerItem,
                    ]}
                    onPress={() => {
                      setFolder(item);
                      setShowFolderPicker(false);
                    }}
                  >
                    <Text style={styles.pickerText}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowFolderPicker(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 10 },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    borderBottomWidth: 1,
    marginBottom: 10,
    paddingVertical: 5,
  },
  folderSection: { marginBottom: 10 },
  folderPicker: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
  },
  folderText: { fontSize: 16 },
  tagsSection: {
    marginBottom: 10,
  },
  tagsLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 5,
  },

  tagInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  checklistSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  checklistLabel: { fontSize: 16 },
  content: {
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    textAlignVertical: "top",
    minHeight: 100,
  },
  counter: {
    fontSize: 12,
    color: "gray",
    textAlign: "right",
    marginTop: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  pickerModal: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    maxHeight: "60%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#007bff",
  },
  pickerItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  selectedPickerItem: { backgroundColor: "#007bff20" },
  pickerText: { fontSize: 16 },
  cancelButton: { marginTop: 10, padding: 10, alignItems: "center" },
  cancelText: { fontSize: 16, color: "#007bff" },
});
