import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from "react-native";
import { exportNotes, importNotes } from "../storage/backupStorage";

export default function SettingsScreen({ navigation }) {
  async function handleExport() {
    const success = await exportNotes();
    if (!success) {
      Alert.alert("Export Failed", "Unable to export notes backup.");
    }
  }

  async function handleImport() {
    const success = await importNotes();
    if (!success) {
      Alert.alert("Import Failed", "Unable to import notes backup.");
    }
  }

  function handleFeedback() {
    const email = "mailto:ronakyadav1609@gmail.com";
    Linking.openURL(email);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Settings</Text>

      <TouchableOpacity style={styles.button} onPress={handleExport}>
        <Text style={styles.buttonText}>Export Backup</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleImport}>
        <Text style={styles.buttonText}>Import Backup</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("About")}
      >
        <Text style={styles.buttonText}>About App</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.feedbackButton]}
        onPress={handleFeedback}
      >
        <Text style={styles.buttonText}>Send Feedback</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.trashButton]}
        onPress={() => navigation.navigate("Trash")}
      >
        <Text style={styles.buttonText}>Trash</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  button: {
    padding: 15,
    backgroundColor: "#007bff",
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  feedbackButton: {
    backgroundColor: "#28a745",
  },
  trashButton: {
    backgroundColor: "red",
  },
  buttonText: { color: "#fff", fontSize: 16 },
});
