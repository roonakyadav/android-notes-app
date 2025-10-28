import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from "react-native";
import { saveNote } from "../storage/storage";

export default function VersionHistoryScreen({ route, navigation }) {
  const { note } = route.params;
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const versions = note.versions || [];

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleView = (version) => {
    setSelectedVersion(version);
    setShowViewModal(true);
  };

  const handleRestore = async (version) => {
    const updatedNote = {
      ...note,
      title: version.title,
      content: version.body,
      modifiedAt: new Date().toISOString(),
    };
    await saveNote(updatedNote);
    navigation.goBack();
    // Optionally, navigate back to ViewNote with updated note, but since goBack, and parent will refresh, but for now, just go back.
    // Perhaps show toast, but since not in ViewScreen, maybe alert.
    alert("Note restored to this version.");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Previous Versions</Text>
      <Text style={styles.subtitle}>
        View previous versions or restore this note to an earlier state
      </Text>
      {versions.length === 0 ? (
        <Text style={styles.noVersions}>
          No previous versions available. Versions are saved each time you edit
          and save a note.
        </Text>
      ) : (
        versions.map((version, index) => (
          <View key={index} style={styles.versionItem}>
            <Text style={styles.versionDate}>
              Saved on: {new Date(version.timestamp).toLocaleDateString()} at{" "}
              {new Date(version.timestamp).toLocaleTimeString()}
            </Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => handleView(version)}
              >
                <Text style={styles.buttonText}>View</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.restoreButton}
                onPress={() => handleRestore(version)}
              >
                <Text style={styles.buttonText}>Restore</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.closeText}>Close</Text>
      </TouchableOpacity>
      <Modal
        visible={showViewModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowViewModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedVersion?.title}</Text>
            <ScrollView style={styles.scrollContent}>
              <Text style={styles.modalBody}>{selectedVersion?.body}</Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowViewModal(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    color: "#007bff",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
    color: "#666",
  },
  noVersions: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
  },
  versionItem: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
  versionDate: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  viewButton: {
    backgroundColor: "#28a745",
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginRight: 5,
  },
  restoreButton: {
    backgroundColor: "#ffc107",
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginLeft: 5,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  closeButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 20,
  },
  closeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "90%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: 10,
  },
  scrollContent: {
    marginBottom: 10,
  },
  modalBody: {
    fontSize: 16,
    lineHeight: 24,
    color: "#000",
  },
  closeModalButton: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
    alignSelf: "center",
  },
});
