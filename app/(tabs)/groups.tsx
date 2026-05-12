import { useGroups } from "@/hooks/useGroups";
import { GroupWithMembers } from "@/types/database";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function GroupsScreen() {
  const router = useRouter();
  const { groups, loading, refetch } = useGroups();
  const [refreshing, setRefreshing] = useState(false);

  // Refetch groups when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const renderGroup = ({ item }: { item: GroupWithMembers }) => (
    <TouchableOpacity
      onPress={() => router.push(`/group/${item.id}`)}
      className="bg-white rounded-2xl p-4 mx-4 mb-3 shadow-sm"
    >
      <View className="flex-row justify-between items-center">
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900">{item.name}</Text>
          <Text className="text-gray-500 mt-1">
            {item.members?.length || 0} miembros
          </Text>
        </View>
        <View className="bg-emerald-100 px-3 py-1 rounded-full">
          <Text className="text-emerald-700 font-mono font-bold">
            {item.code}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-gray-100">
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={renderGroup}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-5xl mb-4">👥</Text>
            <Text className="text-gray-500 text-lg text-center px-8">
              No tienes grupos aun
            </Text>
          </View>
        }
        ListHeaderComponent={
          <View className="flex-row mx-4 mb-4">
            <TouchableOpacity
              onPress={() => router.push("/group/create")}
              className="flex-1 bg-emerald-500 py-3 rounded-full mr-2"
            >
              <Text className="text-white font-bold text-center">+ Crear</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/group/join")}
              className="flex-1 bg-white py-3 rounded-full ml-2 border border-gray-200"
            >
              <Text className="text-gray-700 font-medium text-center">
                Unirse
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}
