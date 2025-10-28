import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ErrorBoundary from "./components/ErrorBoundary";
import NoteListScreen from "./screens/NoteListScreen";
import NoteViewScreen from "./screens/NoteViewScreen";
import NoteEditorScreen from "./screens/NoteEditorScreen";
import VersionHistoryScreen from "./screens/VersionHistoryScreen";
import SettingsScreen from "./screens/SettingsScreen";
import AboutScreen from "./screens/AboutScreen";
import TrashScreen from "./screens/TrashScreen";
import ArchiveScreen from "./screens/ArchiveScreen";
import Constants from "expo-constants";

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    const key = Constants.expoConfig?.extra?.GEMINI_API_KEY;
    if (key && typeof key === "string" && key.trim()) {
      console.log(`Gemini Key Loaded: Yes ${key.substring(0, 5)}...`);
    } else {
      console.log("Gemini Key Loaded: No");
    }
  }, []);


  return (
    <ErrorBoundary>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Notes">
          <Stack.Screen
            name="Notes"
            component={NoteListScreen}
            options={{ title: "Notes" }}
          />
          <Stack.Screen
            name="Trash"
            component={TrashScreen}
            options={{ title: "Trash" }}
          />
          <Stack.Screen
            name="Archive"
            component={ArchiveScreen}
            options={{ title: "Archive" }}
          />
          <Stack.Screen
            name="ViewNote"
            component={NoteViewScreen}
            options={{ title: "View Note" }}
          />
          <Stack.Screen
            name="EditNote"
            component={NoteEditorScreen}
            options={{ title: "Edit Note" }}
          />
          <Stack.Screen
            name="VersionHistory"
            component={VersionHistoryScreen}
            options={{ title: "Version History" }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: "Settings" }}
          />
          <Stack.Screen
            name="About"
            component={AboutScreen}
            options={{ title: "About" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ErrorBoundary>
  );
}
