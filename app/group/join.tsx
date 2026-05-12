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

export default function JoinGroupScreen() {
  const router = useRouter();
  const { joinGroup } = useGroups();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (code.trim().length !== 6) {
      Alert.alert("Error", "El codigo debe tener 6 caracteres");
      return;
    }

    setLoading(true);
    try {
      const group = await joinGroup(code.trim());
      Alert.alert("Te uniste!", `Ahora eres parte de ${group.name}`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "No se pudo unir al grupo");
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
        <Text className="text-gray-700 font-medium mb-2">Codigo del grupo</Text>
        <TextInput
          value={code}
          onChangeText={(text) => setCode(text.toUpperCase())}
          placeholder="Ej: ABC123"
          className="bg-white p-4 rounded-xl mb-4 text-gray-900 text-center text-2xl font-mono tracking-widest"
          autoCapitalize="characters"
          maxLength={6}
          autoFocus
        />

        <Text className="text-gray-500 text-sm text-center mb-8">
          Pide el codigo de 6 caracteres al administrador del grupo
        </Text>

        {/* Join Button */}
        <TouchableOpacity
          onPress={handleJoin}
          disabled={loading || code.length !== 6}
          className={`py-4 rounded-full ${
            loading || code.length !== 6 ? "bg-gray-300" : "bg-emerald-500"
          }`}
        >
          <Text className="text-white text-center font-bold text-lg">
            {loading ? "Uniendose..." : "Unirse al grupo"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
