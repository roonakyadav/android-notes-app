import React from "react";
import { View, TextInput, StyleSheet } from "react-native";

export default function SearchBar({ query, setQuery }) {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search notes..."
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  input: {
    height: 40,
    fontSize: 16,
  },
});
