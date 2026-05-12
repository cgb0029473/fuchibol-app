import { MatchCard } from "@/components/MatchCard";
import { useAuth } from "@/hooks/useAuth";
import { useGroups } from "@/hooks/useGroups";
import { supabase } from "@/lib/supabase";
import { MatchWithAttendances } from "@/types/database";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { groups, getUserRole } = useGroups();

  const [matches, setMatches] = useState<MatchWithAttendances[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const group = groups.find((g) => g.id === id);
  const isAdmin = getUserRole(id) === "admin";

  const fetchMatches = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("matches")
        .select(
          `
          *,
          group:groups (*),
          attendances (
            *,
            user:users (*)
          )
        `,
        )
        .eq("group_id", id)
        .order("scheduled_date", { ascending: true });

      if (error) throw error;
      setMatches((data as MatchWithAttendances[]) || []);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMatches();
    setRefreshing(false);
  }, [fetchMatches]);

  const handleShare = async () => {
    if (!group) return;
    try {
      await Share.share({
        message: `Unete a mi grupo de FUCHIBOL "${group.name}"! Usa el codigo: ${group.code}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  if (!group) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-100">
        <Text className="text-gray-500">Grupo no encontrado</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: group.name || "Grupo",
          headerShown: true,
          headerStyle: { backgroundColor: "#2d8a3e" },
          headerTintColor: "#ffffff",
        }}
      />
      <SafeAreaView className="flex-1 bg-gray-100" edges={["bottom"]}>
        {/* Group Header */}
        <View className="bg-white px-6 py-4 border-b border-gray-100">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-gray-500">Codigo de invitacion</Text>
              <Text className="text-2xl font-mono font-bold text-emerald-600">
                {group.code}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleShare}
              className="bg-emerald-100 px-4 py-2 rounded-full"
            >
              <Text className="text-emerald-700 font-medium">Compartir</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-gray-500 mt-3">
            {group.members?.length || 0} miembros · {group.max_players}{" "}
            jugadores por partido
          </Text>
        </View>

        {/* Matches List */}
        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MatchCard match={item} />}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={
            isAdmin ? (
              <TouchableOpacity
                onPress={() => router.push("/match/create")}
                className="bg-emerald-500 mx-4 mb-4 py-3 rounded-full flex-row items-center justify-center"
              >
                <Text className="text-white font-bold text-lg">
                  + Crear partido
                </Text>
              </TouchableOpacity>
            ) : null
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-16">
              <Text className="text-5xl mb-4">📅</Text>
              <Text className="text-gray-500 text-lg text-center">
                {isAdmin
                  ? "Crea tu primer partido"
                  : "No hay partidos programados"}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </>
  );
}
