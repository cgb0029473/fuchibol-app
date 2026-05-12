import { useAuth } from "@/hooks/useAuth";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Image, Text, TouchableOpacity, View } from "react-native";

export default function ProfileScreen() {
  const { user, loading, signOut, refetchUser } = useAuth();
  const [isRefetching, setIsRefetching] = useState(false);

  // Refetch user data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        setIsRefetching(true);
        try {
          await refetchUser();
        } finally {
          setIsRefetching(false);
        }
      };
      fetchData();
    }, [refetchUser]),
  );

  const handleRetry = useCallback(async () => {
    setIsRefetching(true);
    try {
      await refetchUser();
    } finally {
      setIsRefetching(false);
    }
  }, [refetchUser]);

  if (loading || isRefetching) {
    return (
      <View className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 bg-gray-100 items-center justify-center px-8">
        <Text className="text-gray-700 text-lg font-semibold text-center">
          No pudimos cargar tu perfil
        </Text>
        <Text className="text-gray-500 text-center mt-2">
          Toca reintentar para volver a sincronizar tus datos.
        </Text>

        <TouchableOpacity
          onPress={handleRetry}
          className="mt-6 bg-emerald-500 px-8 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSignOut = async () => {
    Alert.alert("Cerrar sesion", "Estas seguro que quieres cerrar sesion?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesion",
        style: "destructive",
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const initials =
    user?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "??";

  return (
    <View className="flex-1 bg-gray-100">
      {/* Profile Header */}
      <View className="bg-white px-6 py-8 items-center">
        {user?.avatar_url ? (
          <Image
            source={{ uri: user.avatar_url }}
            className="w-24 h-24 rounded-full border-4 border-emerald-500"
          />
        ) : (
          <View className="w-24 h-24 rounded-full bg-emerald-500 items-center justify-center">
            <Text className="text-white text-3xl font-bold">{initials}</Text>
          </View>
        )}
        <Text className="text-2xl font-bold text-gray-900 mt-4">
          {user.full_name || "Usuario"}
        </Text>
        <Text className="text-gray-500 mt-1">{user.email}</Text>
      </View>

      {/* Menu Items */}
      <View className="mt-6">
        <TouchableOpacity className="bg-white px-6 py-4 flex-row items-center border-b border-gray-100">
          <Text className="text-2xl mr-4">⚙️</Text>
          <Text className="text-gray-900 text-lg flex-1">Configuracion</Text>
          <Text className="text-gray-400">→</Text>
        </TouchableOpacity>

        <TouchableOpacity className="bg-white px-6 py-4 flex-row items-center border-b border-gray-100">
          <Text className="text-2xl mr-4">📊</Text>
          <Text className="text-gray-900 text-lg flex-1">Estadisticas</Text>
          <Text className="text-gray-400">→</Text>
        </TouchableOpacity>

        <TouchableOpacity className="bg-white px-6 py-4 flex-row items-center">
          <Text className="text-2xl mr-4">❓</Text>
          <Text className="text-gray-900 text-lg flex-1">Ayuda</Text>
          <Text className="text-gray-400">→</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out */}
      <View className="mt-auto px-6 pb-8">
        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-red-500 py-4 rounded-full"
        >
          <Text className="text-white font-bold text-center text-lg">
            Cerrar sesion
          </Text>
        </TouchableOpacity>

        <Text className="text-gray-400 text-center mt-4 text-sm">
          FUCHIBOL v1.0.0
        </Text>
      </View>
    </View>
  );
}
