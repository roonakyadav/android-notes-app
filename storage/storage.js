import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "NOTES_APP_STORAGE";

export async function getNotes() {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (!jsonValue) return [];
    const parsed = JSON.parse(jsonValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Error reading notes, returning []", e);
    return [];
  }
}

export async function saveNote(note) {
  try {
    const notes = await getNotes();
    const index = notes.findIndex((n) => n.id === note.id);
    if (index > -1) {
      const existingNote = notes[index];
      if (!existingNote.versions) existingNote.versions = [];
      existingNote.versions.unshift({
        timestamp: new Date().toISOString(),
        title: existingNote.title,
        body: existingNote.content,
      });
      existingNote.versions = existingNote.versions.slice(0, 5);
      notes[index] = {
        ...notes[index],
        ...note,
        modifiedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return notes[index];
    } else {
      const now = new Date().toISOString();
      const newNote = {
        ...note,
        createdAt: now,
        modifiedAt: now,
        deleted: false,
        tags: note.tags || [],
        locked: false,
        fontStyle: note.fontStyle || "serif",
        backgroundColor: note.backgroundColor || "#FFFFFF",
        pinned: note.pinned || false,
        folder: note.folder || "General",
        checklistMode: note.checklistMode || false,
        checkedItems: note.checkedItems || [],
        archived: note.archived || false,
        versions: [
          {
            timestamp: now,
            title: note.title,
            body: note.content,
          },
        ],
      };
      notes.push(newNote);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return notes[notes.length - 1];
    }
  } catch (e) {
    console.error("Error saving note", e);
    return null;
  }
}

export async function softDeleteNote(id) {
  try {
    const notes = await getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index > -1) {
      notes[index] = {
        ...notes[index],
        deleted: true,
        deletedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  } catch (e) {
    console.error("Error soft deleting note", e);
  }
}

export async function restoreNote(id) {
  try {
    const notes = await getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index > -1) {
      const { deletedAt, ...rest } = notes[index];
      notes[index] = { ...rest, deleted: false };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  } catch (e) {
    console.error("Error restoring note", e);
  }
}

export async function deleteNotePermanently(id) {
  try {
    const notes = await getNotes();
    const filtered = notes.filter((n) => n.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error("Error permanently deleting note", e);
  }
}

export async function deleteNote(id) {
  // Keep for compatibility, but now soft delete
  return softDeleteNote(id);
}

export async function archiveNote(id) {
  try {
    const notes = await getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index > -1) {
      notes[index] = {
        ...notes[index],
        archived: true,
        archivedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  } catch (e) {
    console.error("Error archiving note", e);
  }
}

export async function restoreArchivedNote(id) {
  try {
    const notes = await getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index > -1) {
      const { archivedAt, ...rest } = notes[index];
      notes[index] = { ...rest, archived: false };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  } catch (e) {
    console.error("Error restoring archived note", e);
  }
}

export async function clearAllNotes() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Error clearing notes", e);
  }
}

export async function cleanExpiredTrash() {
  try {
    const notes = await getNotes();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const activeNotes = notes.filter(
      (n) => !n.deleted || new Date(n.deletedAt) > thirtyDaysAgo,
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activeNotes));
  } catch (e) {
    console.error("Error cleaning expired trash", e);
  }
}
