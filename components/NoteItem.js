import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

export default function NoteItem({ note, onPress, onLongPress }) {
  return (
    <TouchableOpacity
      style={styles.note}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <Text style={styles.title}>{note.title}</Text>
      <Text numberOfLines={2}>{note.content}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  note: {
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
  },
  title: { fontWeight: "bold", fontSize: 16 },
  noteTags: { color: "#007bff" },
});
