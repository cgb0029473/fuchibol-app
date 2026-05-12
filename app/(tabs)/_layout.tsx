import { Tabs } from "expo-router";
import { Text } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#10b981",
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: true,
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e5e7eb",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Partidos",
          headerTitle: "FUCHIBOL",
          headerStyle: { backgroundColor: "#2d8a3e" },
          headerTitleStyle: { color: "#ffffff", fontWeight: "bold" },
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>⚽</Text>,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: "Grupos",
          headerTitle: "Mis Grupos",
          headerStyle: { backgroundColor: "#2d8a3e" },
          headerTitleStyle: { color: "#ffffff", fontWeight: "bold" },
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👥</Text>,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          headerTitle: "Mi Perfil",
          headerStyle: { backgroundColor: "#2d8a3e" },
          headerTitleStyle: { color: "#ffffff", fontWeight: "bold" },
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
        }}
      />
    </Tabs>
  );
}
