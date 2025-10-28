import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function TagSelector({ tags, selectedTag, onSelect }) {
  return (
    <View style={styles.container}>
      {tags.map((tag) => (
        <TouchableOpacity
          key={tag}
          style={[
            styles.tagButton,
            selectedTag === tag && styles.selectedTagButton,
          ]}
          onPress={() => onSelect(tag)}
        >
          <Text
            style={[
              styles.tagText,
              selectedTag === tag && styles.selectedTagText,
            ]}
          >
            {tag}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 10,
  },
  tagButton: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    margin: 5,
  },
  selectedTagButton: {
    backgroundColor: "#007bff",
  },
  tagText: {
    color: "#000",
  },
  selectedTagText: {
    color: "#fff",
  },
});
