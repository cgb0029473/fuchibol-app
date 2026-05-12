import { MatchWithAttendances } from "@/types/database";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

type MatchCardProps = {
  match: MatchWithAttendances;
};

export function MatchCard({ match }: MatchCardProps) {
  const router = useRouter();
  const confirmedCount = match.attendances.filter(
    (a) => a.status === "confirmed",
  ).length;
  const date = new Date(match.scheduled_date);

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return "Hoy";
    if (isTomorrow) return "Manana";

    return date.toLocaleDateString("es", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("es", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isFull = confirmedCount >= (match.group?.max_players || 5);

  return (
    <TouchableOpacity
      onPress={() => router.push(`/match/${match.id}`)}
      className="bg-white dark:bg-gray-800 rounded-2xl p-4 mx-4 mb-3 shadow-sm"
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900 dark:text-white">
            {match.group?.name || "Partido"}
          </Text>
          {match.location && (
            <Text className="text-gray-500 dark:text-gray-400 mt-1">
              {match.location}
            </Text>
          )}
        </View>
        <View className="items-end">
          <Text className="text-emerald-600 font-bold text-lg">
            {formatDate(date)}
          </Text>
          <Text className="text-gray-500 dark:text-gray-400">
            {formatTime(date)}
          </Text>
        </View>
      </View>

      <View className="flex-row justify-between items-center mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
        <View className="flex-row items-center">
          <View
            className={`w-3 h-3 rounded-full mr-2 ${
              isFull ? "bg-red-500" : "bg-emerald-500"
            }`}
          />
          <Text className="text-gray-600 dark:text-gray-300">
            {confirmedCount}/{match.group?.max_players || 5} confirmados
          </Text>
        </View>
        <Text className="text-emerald-600 font-semibold">Ver campo →</Text>
      </View>
    </TouchableOpacity>
  );
}
