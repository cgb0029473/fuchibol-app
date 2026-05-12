import { AttendanceWithUser } from "@/types/database";
import { Image, Text, View } from "react-native";

type PlayerPositionProps = {
  player: AttendanceWithUser;
  position: number;
  isGoalkeeper: boolean;
};

export function PlayerPosition({
  player,
  position,
  isGoalkeeper,
}: PlayerPositionProps) {
  const initials =
    player.user.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "??";

  return (
    <View className="items-center">
      {/* Goalkeeper gloves icon */}
      {isGoalkeeper && (
        <Text className="text-lg mb-1">🧤</Text>
      )}

      {player.user.avatar_url ? (
        <View className={isGoalkeeper ? "relative" : ""}>
          <Image
            source={{ uri: player.user.avatar_url }}
            className={`rounded-full ${
              isGoalkeeper
                ? "w-16 h-16 border-4 border-yellow-400"
                : "w-12 h-12 border-2 border-white"
            }`}
          />
          {isGoalkeeper && (
            <View className="absolute -bottom-1 -right-1 bg-yellow-500 rounded-full w-6 h-6 items-center justify-center border-2 border-white">
              <Text className="text-xs">🥅</Text>
            </View>
          )}
        </View>
      ) : (
        <View className="relative">
          <View
            className={`rounded-full items-center justify-center ${
              isGoalkeeper
                ? "w-16 h-16 bg-yellow-500 border-4 border-yellow-300"
                : "w-12 h-12 bg-emerald-600 border-2 border-white"
            }`}
          >
            <Text className={`text-white font-bold ${isGoalkeeper ? "text-base" : "text-sm"}`}>
              {initials}
            </Text>
          </View>
          {isGoalkeeper && (
            <View className="absolute -bottom-1 -right-1 bg-yellow-500 rounded-full w-6 h-6 items-center justify-center border-2 border-white">
              <Text className="text-xs">🥅</Text>
            </View>
          )}
        </View>
      )}

      <View
        className={`mt-1 px-2 py-0.5 rounded ${isGoalkeeper ? "bg-yellow-500" : "bg-black/50"}`}
      >
        <Text className="text-white text-xs font-medium" numberOfLines={1}>
          {player.user.full_name?.split(" ")[0] || "Jugador"}
        </Text>
      </View>

      {isGoalkeeper && (
        <View className="bg-yellow-500/80 px-2 py-0.5 rounded mt-0.5">
          <Text className="text-white text-[10px] font-bold">
            ARQUERO
          </Text>
        </View>
      )}
    </View>
  );
}
