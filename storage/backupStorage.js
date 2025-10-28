import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getNotes, saveNote } from "./storage";
import { Alert } from "react-native";

const STORAGE_KEY = "NOTES_APP_STORAGE";

export async function exportNotes() {
  try {
    const notes = await getNotes();
    const fileUri = FileSystem.documentDirectory + "notes_backup.json";
    await FileSystem.writeAsStringAsync(
      fileUri,
      JSON.stringify(notes, null, 2),
    );
    const available = await Sharing.isAvailableAsync();
    if (available) {
      try {
        await Sharing.shareAsync(fileUri);
        Alert.alert("Export Success", "Backup shared successfully.");
      } catch (shareError) {
        console.error("Sharing failed:", shareError);
        Alert.alert("Export Success", `Backup saved locally at ${fileUri}.`);
      }
    } else {
      Alert.alert("Export Success", `Backup saved locally at ${fileUri}.`);
    }
    return true;
  } catch (e) {
    console.error("Error exporting notes:", e);
    Alert.alert("Export Failed", `Unable to export notes: ${e.message || e.toString()}`);
    return false;
  }
}

export async function importNotes() {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/json"],
    });
    if (result.canceled) return false;

    const fileUri = result.assets[0].uri;
    const content = await FileSystem.readAsStringAsync(fileUri);
    let importedNotes;
    try {
      importedNotes = JSON.parse(content);
    } catch (e) {
      console.error("JSON parse error:", e);
      Alert.alert(
        "Error",
        "Invalid JSON format. Please ensure the file is a valid notes backup.",
      );
      return false;
    }
    if (!Array.isArray(importedNotes)) {
      Alert.alert(
        "Error",
        "Invalid backup file format. Expected an array of notes.",
      );
      return false;
    }
    importedNotes = importedNotes.map((note) => ({
      ...note,
      tags: Array.isArray(note.tags) ? note.tags : note.tag ? [note.tag] : [], // handle old single tag
    }));

    const existingNotes = await getNotes();

    // Show options: merge or replace
    Alert.alert(
      "Import Options",
      "Merge notes or replace all existing notes?",
      [
        { text: "Replace", onPress: () => replaceNotes(importedNotes) },
        {
          text: "Merge",
          onPress: () => mergeNotes(existingNotes, importedNotes),
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
    return true;
  } catch (e) {
    console.error("Error importing notes:", e);
    Alert.alert("Error", "Failed to import notes.");
    return false;
  }
}

async function replaceNotes(importedNotes) {
  try {
    const now = new Date().toISOString();
    const processedNotes = importedNotes.map((note) => ({
      ...note,
      modifiedAt: now, // update modified
    }));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(processedNotes));
    Alert.alert("Success", "Notes replaced.");
  } catch (e) {
    console.error("Error replacing notes:", e);
  }
}

async function mergeNotes(existingNotes, importedNotes) {
  try {
    const merged = [...existingNotes];
    const now = new Date().toISOString();
    for (const imported of importedNotes) {
      const index = merged.findIndex((e) => e.id === imported.id);
      if (index > -1) {
        // Conflict, compare modifiedAt
        const existingDate = new Date(merged[index].modifiedAt);
        const importedDate = new Date(
          imported.modifiedAt || imported.createdAt,
        );
        if (existingDate > importedDate) {
          // keep existing
        } else if (existingDate < importedDate) {
          merged[index] = { ...imported, modifiedAt: now };
        } else {
          // equal, keep local as per task
        }
      } else {
        merged.push({ ...imported, modifiedAt: now });
      }
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    Alert.alert("Success", "Notes merged.");
  } catch (e) {
    console.error("Error merging notes:", e);
  }
}
