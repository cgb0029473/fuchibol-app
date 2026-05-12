import { MatchCard } from "@/components/MatchCard";
import { useAuth } from "@/hooks/useAuth";
import { useGroups } from "@/hooks/useGroups";
import { supabase } from "@/lib/supabase";
import { MatchWithAttendances } from "@/types/database";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function MatchesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { groups, refetch: refetchGroups } = useGroups();
  const [matches, setMatches] = useState<MatchWithAttendances[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMatches = useCallback(async () => {
    if (!user || groups.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const groupIds = groups.map((g) => g.id);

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
        .in("group_id", groupIds)
        .gte("scheduled_date", new Date().toISOString())
        .order("scheduled_date", { ascending: true });

      if (error) throw error;
      setMatches((data as MatchWithAttendances[]) || []);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  }, [user, groups]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // Refetch when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetchGroups();
      fetchMatches();
    }, [refetchGroups, fetchMatches])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMatches();
    setRefreshing(false);
  }, [fetchMatches]);

  if (groups.length === 0) {
    return (
      <View className="flex-1 bg-gray-100 items-center justify-center px-8">
        <Text className="text-6xl mb-4">👥</Text>
        <Text className="text-2xl font-bold text-gray-800 text-center mb-2">
          No tienes grupos
        </Text>
        <Text className="text-gray-500 text-center mb-8">
          Crea o unete a un grupo para ver los partidos
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/group/create")}
          className="bg-emerald-500 py-3 px-8 rounded-full mb-3"
        >
          <Text className="text-white font-bold">Crear grupo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/group/join")}
          className="bg-white py-3 px-8 rounded-full border border-gray-200"
        >
          <Text className="text-gray-700 font-medium">Unirse con codigo</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MatchCard match={item} />}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-5xl mb-4">📅</Text>
            <Text className="text-gray-500 text-lg">
              No hay partidos programados
            </Text>
          </View>
        }
      />
    </View>
  );
}
