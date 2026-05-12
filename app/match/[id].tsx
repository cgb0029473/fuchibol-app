import { AttendanceButton } from "@/components/AttendanceButton";
import { FootballField } from "@/components/FootballField";
import { useAuth } from "@/hooks/useAuth";
import { useMatch } from "@/hooks/useMatch";
import { Stack, useLocalSearchParams } from "expo-router";
import { Alert, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    match,
    loading,
    confirmAttendance,
    cancelAttendance,
    getMyAttendance,
    getConfirmedPlayers,
  } = useMatch(id);
  const { user } = useAuth();

  if (loading || !match) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-100">
        <Text className="text-gray-500">Cargando...</Text>
      </View>
    );
  }

  const myAttendance = getMyAttendance();
  const confirmedPlayers = getConfirmedPlayers();
  const isConfirmed = myAttendance?.status === "confirmed";
  const isFull = confirmedPlayers.length >= (match.group?.max_players || 5);
  const canConfirm = !isFull || isConfirmed;

  const date = new Date(match.scheduled_date);
  const formattedDate = date.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const formattedTime = date.toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleConfirm = async () => {
    try {
      await confirmAttendance();
    } catch (error) {
      Alert.alert("Error", "No se pudo confirmar tu asistencia");
    }
  };

  const handleCancel = async () => {
    try {
      await cancelAttendance();
    } catch (error) {
      Alert.alert("Error", "No se pudo cancelar tu asistencia");
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: match.group?.name || "Partido",
          headerStyle: { backgroundColor: "#2d8a3e" },
          headerTintColor: "#ffffff",
        }}
      />
      <SafeAreaView className="flex-1 bg-gray-100" edges={["bottom"]}>
        {/* Match Info */}
        <View className="bg-white px-6 py-4 border-b border-gray-100">
          <Text className="text-xl font-bold text-gray-900 capitalize">
            {formattedDate}
          </Text>
          <Text className="text-emerald-600 font-bold text-2xl mt-1">
            {formattedTime}
          </Text>
          {match.location && (
            <Text className="text-gray-500 mt-2">📍 {match.location}</Text>
          )}
        </View>

        {/* Football Field */}
        <View className="flex-1 py-4">
          <FootballField
            players={confirmedPlayers}
            maxPlayers={match.group?.max_players || 5}
          />
        </View>

        {/* Attendance Button */}
        {canConfirm ? (
          <AttendanceButton
            isConfirmed={isConfirmed}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          />
        ) : (
          <View className="bg-gray-200 py-4 mx-4 mb-4 rounded-full">
            <Text className="text-gray-500 text-center font-bold text-lg">
              Partido completo
            </Text>
          </View>
        )}

        {/* Warning for goalkeeper */}
        {isConfirmed &&
          confirmedPlayers.length === (match.group?.max_players || 5) &&
          confirmedPlayers[confirmedPlayers.length - 1]?.user_id ===
            user?.id && (
            <View className="bg-yellow-100 mx-4 mb-4 p-3 rounded-lg">
              <Text className="text-yellow-800 text-center font-medium">
                🥅 Eres el ultimo en confirmar... al arco!
              </Text>
            </View>
          )}
      </SafeAreaView>
    </>
  );
}
