import { useGroups } from "@/hooks/useGroups";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function CreateGroupScreen() {
  const router = useRouter();
  const { createGroup } = useGroups();

  const [name, setName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState("5");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Ingresa un nombre para el grupo");
      return;
    }

    const players = parseInt(maxPlayers) || 5;
    if (players < 2 || players > 11) {
      Alert.alert("Error", "El numero de jugadores debe ser entre 2 y 11");
      return;
    }

    setLoading(true);
    try {
      const group = await createGroup(name.trim(), players);
      Alert.alert(
        "Grupo creado!",
        `Comparte el codigo ${group.code} con tus amigos`,
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      Alert.alert("Error", "No se pudo crear el grupo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-100"
    >
      <View className="flex-1 p-6">
        {/* Group Name */}
        <Text className="text-gray-700 font-medium mb-2">Nombre del grupo</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ej: Los Cracks del Barrio"
          className="bg-white p-4 rounded-xl mb-6 text-gray-900"
          autoFocus
        />

        {/* Max Players */}
        <Text className="text-gray-700 font-medium mb-2">
          Jugadores por partido
        </Text>
        <View className="flex-row flex-wrap mb-6">
          {["5", "6", "7", "8", "10", "11"].map((num) => (
            <TouchableOpacity
              key={num}
              onPress={() => setMaxPlayers(num)}
              className={`mr-2 mb-2 w-12 h-12 rounded-full items-center justify-center ${
                maxPlayers === num
                  ? "bg-emerald-500"
                  : "bg-white border border-gray-200"
              }`}
            >
              <Text
                className={`text-lg font-bold ${
                  maxPlayers === num ? "text-white" : "text-gray-700"
                }`}
              >
                {num}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-gray-500 text-sm mb-8">
          El ultimo jugador en confirmar asistencia sera el arquero
        </Text>

        {/* Create Button */}
        <TouchableOpacity
          onPress={handleCreate}
          disabled={loading}
          className={`py-4 rounded-full ${loading ? "bg-gray-300" : "bg-emerald-500"}`}
        >
          <Text className="text-white text-center font-bold text-lg">
            {loading ? "Creando..." : "Crear grupo"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
