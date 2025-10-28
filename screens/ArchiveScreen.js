import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { getNotes, restoreArchivedNote } from "../storage/storage";
import { useIsFocused } from "@react-navigation/native";

export default function ArchiveScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    loadNotes();
  }, [isFocused]);

  async function loadNotes() {
    const savedNotes = await getNotes();
    const archivedNotes = savedNotes.filter((n) => n.archived);
    setNotes(archivedNotes);
  }

  async function handleRestore(id) {
    await restoreArchivedNote(id);
    loadNotes();
  }

  return (
    <View style={styles.container}>
      {notes.length === 0 ? (
        <Text style={styles.empty}>No archived notes</Text>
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
              {item.archivedAt && (
                <Text style={styles.archivedAt}>
                  Archived on {new Date(item.archivedAt).toLocaleString()}
                </Text>
              )}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleRestore(item.id)}
                >
                  <Text style={styles.buttonText}>Restore Note</Text>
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
  note: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
  },
  title: { fontWeight: "bold", fontSize: 16 },
  tags: { color: "#007bff", marginBottom: 5 },
  archivedAt: { fontSize: 12, color: "#666", marginTop: 5 },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  button: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  buttonText: { color: "#fff", fontSize: 14 },
  empty: { textAlign: "center", marginTop: 20, fontSize: 16 },
});
