import { AttendanceWithUser } from "@/types/database";
import { Text, View } from "react-native";
import { PlayerPosition } from "./PlayerPosition";

type FootballFieldProps = {
  players: AttendanceWithUser[];
  maxPlayers: number;
};

export function FootballField({ players, maxPlayers }: FootballFieldProps) {
  // Get confirmed players sorted by confirmation time
  const confirmedPlayers = players.filter((p) => p.status === "confirmed");

  // Determine goalkeeper (last to confirm if we have maxPlayers)
  const goalkeeperIndex =
    confirmedPlayers.length >= maxPlayers ? maxPlayers - 1 : -1;

  // Position mapping for half field (bottom half only)
  // Formation: 2 forwards - 2 defenders - 1 goalkeeper
  // Position 0,1: First and second to confirm - Forwards
  // Position 2,3: Third and fourth - Defenders
  // Position 4: Fifth (last) - Goalkeeper
  const getPositionStyle = (index: number, total: number) => {
    if (total <= 1) {
      return { top: "15%", left: "50%", transform: [{ translateX: -24 }] };
    }

    if (total === 2) {
      // 2 players: 1 forward, 1 goalkeeper
      if (index === 0)
        return { top: "15%", left: "50%", transform: [{ translateX: -24 }] };
      if (index === 1)
        return { top: "78%", left: "50%", transform: [{ translateX: -28 }] }; // Goalkeeper
    }

    if (total === 3) {
      // 3 players: 2 forwards, 1 goalkeeper
      if (index === 0)
        return { top: "12%", left: "30%", transform: [{ translateX: -24 }] };
      if (index === 1)
        return { top: "12%", left: "70%", transform: [{ translateX: -24 }] };
      if (index === 2)
        return { top: "78%", left: "50%", transform: [{ translateX: -28 }] }; // Goalkeeper
    }

    if (total === 4) {
      // 4 players: 2 forwards, 1 defender, 1 goalkeeper
      if (index === 0)
        return { top: "10%", left: "30%", transform: [{ translateX: -24 }] };
      if (index === 1)
        return { top: "10%", left: "70%", transform: [{ translateX: -24 }] };
      if (index === 2)
        return { top: "45%", left: "50%", transform: [{ translateX: -24 }] };
      if (index === 3)
        return { top: "78%", left: "50%", transform: [{ translateX: -28 }] }; // Goalkeeper
    }

    // 5 players: 2 forwards, 2 defenders, 1 goalkeeper
    if (index === 0)
      return { top: "8%", left: "28%", transform: [{ translateX: -24 }] }; // Left forward
    if (index === 1)
      return { top: "8%", left: "72%", transform: [{ translateX: -24 }] }; // Right forward
    if (index === 2)
      return { top: "42%", left: "25%", transform: [{ translateX: -24 }] }; // Left defender
    if (index === 3)
      return { top: "42%", left: "75%", transform: [{ translateX: -24 }] }; // Right defender
    if (index === 4)
      return { top: "78%", left: "50%", transform: [{ translateX: -28 }] }; // Goalkeeper

    // Extra players (subs) - show on the side
    return {
      top: `${15 + (index - 5) * 12}%`,
      left: "5%",
      transform: [{ translateX: 0 }],
    };
  };

  return (
    <View className="flex-1 bg-field-grass rounded-3xl overflow-hidden mx-4 my-2 shadow-lg">
      {/* Half field markings */}
      <View className="absolute inset-0">
        {/* Midfield line (top edge) */}
        <View className="absolute top-0 left-0 right-0 h-1 bg-white/50" />

        {/* Center circle (half, at top) */}
        <View
          className="absolute -top-12 left-1/2 w-24 h-24 rounded-full border-2 border-white/40"
          style={{ transform: [{ translateX: -48 }] }}
        />

        {/* Penalty area / Box */}
        <View
          className="absolute bottom-0 left-1/2 w-48 h-28 border-2 border-white/40 border-b-0"
          style={{ transform: [{ translateX: -96 }] }}
        />

        {/* Goal area (small box) */}
        <View
          className="absolute bottom-0 left-1/2 w-28 h-12 border-2 border-white/40 border-b-0"
          style={{ transform: [{ translateX: -56 }] }}
        />

        {/* Penalty arc */}
        <View
          className="absolute bottom-24 left-1/2 w-20 h-10 rounded-t-full border-2 border-white/40 border-b-0"
          style={{ transform: [{ translateX: -40 }] }}
        />

        {/* Penalty spot */}
        <View
          className="absolute bottom-20 left-1/2 w-2 h-2 rounded-full bg-white/50"
          style={{ transform: [{ translateX: -4 }] }}
        />

        {/* Goal */}
        <View
          className="absolute -bottom-1 left-1/2 w-24 h-5 bg-white/20 border-2 border-white/60 border-b-0 rounded-t"
          style={{ transform: [{ translateX: -48 }] }}
        />

        {/* Corner arcs */}
        <View className="absolute bottom-0 left-0 w-8 h-8 border-2 border-white/40 rounded-tr-full border-b-0 border-l-0" />
        <View className="absolute bottom-0 right-0 w-8 h-8 border-2 border-white/40 rounded-tl-full border-b-0 border-r-0" />
      </View>

      {/* Players */}
      {confirmedPlayers.slice(0, maxPlayers).map((player, index) => (
        <View
          key={player.id}
          className="absolute"
          style={
            getPositionStyle(
              index,
              Math.min(confirmedPlayers.length, maxPlayers),
            ) as any
          }
        >
          <PlayerPosition
            player={player}
            position={index + 1}
            isGoalkeeper={index === goalkeeperIndex}
          />
        </View>
      ))}

      {/* Empty positions indicator */}
      {confirmedPlayers.length === 0 && (
        <View className="absolute inset-0 items-center justify-center">
          <Text className="text-white/60 text-lg font-medium">
            Sin confirmaciones
          </Text>
          <Text className="text-white/40 text-sm mt-1">
            Se el primero en confirmar
          </Text>
        </View>
      )}

      {/* Player count */}
      <View className="absolute bottom-3 right-3 bg-black/50 px-3 py-1 rounded-full">
        <Text className="text-white font-bold">
          {confirmedPlayers.length}/{maxPlayers}
        </Text>
      </View>
    </View>
  );
}
