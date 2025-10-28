import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Linking,
  TouchableOpacity,
} from "react-native";

export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>About NotesApp</Text>
      <Text style={styles.text}>
        NotesApp is a simple and secure note-taking app developed by Ronak Yadav.
        It helps you organize your thoughts, ideas, and important information in one place.
        All notes are stored locally, ensuring complete privacy and offline access.
      </Text>

      <Text style={styles.text}>
        Features coming soon are cloud sync, collaboration, and AI powered summarization. If you want something specific, feel free to reach out!
      </Text>

      <TouchableOpacity
        onPress={() => Linking.openURL("https://github.com/roonakyadavS/NotesApp")}
        style={[styles.linkButton, { marginTop: 10 }]}
      >
        <Text style={styles.linkText}>View Source Code</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  text: { fontSize: 16, marginBottom: 15 },
  linkButton: { padding: 10, backgroundColor: "#007bff", borderRadius: 8 },
  linkText: { color: "#fff", textAlign: "center", fontSize: 16 },
});
