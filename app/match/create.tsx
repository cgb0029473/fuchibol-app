import { useGroups } from "@/hooks/useGroups";
import { useMatches } from "@/hooks/useMatch";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function CreateMatchScreen() {
  const router = useRouter();
  const { groups, getUserRole } = useGroups();
  const { createMatch } = useMatches();

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);

  // Filter groups where user is admin
  const adminGroups = groups.filter((g) => getUserRole(g.id) === "admin");

  const handleCreate = async () => {
    if (!selectedGroupId) {
      Alert.alert("Error", "Selecciona un grupo");
      return;
    }

    setLoading(true);
    try {
      await createMatch(selectedGroupId, date, location || undefined);
      Alert.alert("Exito", "Partido creado correctamente", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", "No se pudo crear el partido");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("es", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("es", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (adminGroups.length === 0) {
    return (
      <View className="flex-1 bg-gray-100 items-center justify-center px-8">
        <Text className="text-5xl mb-4">🔒</Text>
        <Text className="text-xl font-bold text-gray-800 text-center mb-2">
          No eres admin de ningun grupo
        </Text>
        <Text className="text-gray-500 text-center">
          Solo los administradores pueden crear partidos
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView className="flex-1 bg-gray-100">
        <View className="p-6">
          {/* Group Selection */}
          <Text className="text-gray-700 font-medium mb-2">Grupo</Text>
          <View className="flex-row flex-wrap mb-6">
            {adminGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                onPress={() => setSelectedGroupId(group.id)}
                className={`mr-2 mb-2 px-4 py-2 rounded-full ${
                  selectedGroupId === group.id
                    ? "bg-emerald-500"
                    : "bg-white border border-gray-200"
                }`}
              >
                <Text
                  className={
                    selectedGroupId === group.id
                      ? "text-white font-bold"
                      : "text-gray-700"
                  }
                >
                  {group.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Date */}
          <Text className="text-gray-700 font-medium mb-2">Fecha</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            className="bg-white p-4 rounded-xl mb-4"
          >
            <Text className="text-gray-900 text-lg capitalize">
              {formatDate(date)}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === "ios");
                if (selectedDate) setDate(selectedDate);
              }}
              minimumDate={new Date()}
            />
          )}

          {/* Time */}
          <Text className="text-gray-700 font-medium mb-2">Hora</Text>
          <TouchableOpacity
            onPress={() => setShowTimePicker(true)}
            className="bg-white p-4 rounded-xl mb-4"
          >
            <Text className="text-gray-900 text-lg">{formatTime(date)}</Text>
          </TouchableOpacity>

          {showTimePicker && (
            <DateTimePicker
              value={date}
              mode="time"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) => {
                setShowTimePicker(Platform.OS === "ios");
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}

          {/* Location */}
          <Text className="text-gray-700 font-medium mb-2">
            Ubicacion (opcional)
          </Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Ej: Cancha Don Pepe"
            className="bg-white p-4 rounded-xl mb-6 text-gray-900"
          />

          {/* Create Button */}
          <TouchableOpacity
            onPress={handleCreate}
            disabled={loading}
            className={`py-4 rounded-full ${loading ? "bg-gray-300" : "bg-emerald-500"}`}
          >
            <Text className="text-white text-center font-bold text-lg">
              {loading ? "Creando..." : "Crear partido"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
