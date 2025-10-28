import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import {
  getNotes,
  restoreNote,
  deleteNotePermanently,
  cleanExpiredTrash,
} from "../storage/storage";
import { useIsFocused } from "@react-navigation/native";

export default function TrashScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    loadNotes();
  }, [isFocused]);

  async function loadNotes() {
    await cleanExpiredTrash(); // Clean expired trash before loading
    const savedNotes = await getNotes();
    const deletedNotes = savedNotes.filter((n) => n.deleted);
    setNotes(deletedNotes);
  }

  async function handleRestore(id) {
    await restoreNote(id);
    loadNotes();
  }

  async function handlePermanentDelete(id) {
    Alert.alert(
      "Permanently Delete Note",
      "This action cannot be undone. Proceed?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: () => deletePermanently(id) },
      ],
    );
  }

  async function deletePermanently(id) {
    await deleteNotePermanently(id);
    loadNotes();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.warning}>
        Notes in trash will be automatically deleted after 30 days.
      </Text>
      {notes.length === 0 ? (
        <Text style={styles.empty}>No deleted notes</Text>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.note}>
              <Text style={styles.title}>{item.title}</Text>
              {item.tags && item.tags.length > 0 && (
                <Text style={styles.tags}>#{item.tags.join(" #")}</Text>
              )}
              <Text numberOfLines={2}>{item.content}</Text>
              <Text style={styles.deletedAt}>
                Deleted on {new Date(item.deletedAt).toLocaleString()}
              </Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleRestore(item.id)}
                >
                  <Text style={styles.buttonText}>Restore</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={() => handlePermanentDelete(item.id)}
                >
                  <Text style={styles.buttonText}>Delete Permanently</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 10 },
  warning: {
    fontSize: 14,
    color: "#dc3545",
    textAlign: "center",
    marginBottom: 10,
    fontStyle: "italic",
  },
  note: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
  },
  title: { fontWeight: "bold", fontSize: 16 },
  tags: { color: "#007bff", marginBottom: 5 },
  deletedAt: { fontSize: 12, color: "#666", marginTop: 5 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  button: {
    backgroundColor: "#007bff",
    padding: 8,
    borderRadius: 5,
    flex: 1,
    alignItems: "center",
    marginHorizontal: 5,
  },
  deleteButton: { backgroundColor: "#dc3545" },
  buttonText: { color: "#fff", fontSize: 14 },
  empty: { textAlign: "center", marginTop: 20, fontSize: 16 },
});
