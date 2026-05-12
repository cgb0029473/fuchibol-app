import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle } = useAuth();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      // Hardcodear el redirect URL
      const redirectUrl = "fuchibol://";

      console.log("Redirect URL:", redirectUrl);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      console.log("Auth URL:", data?.url);

      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUrl,
        );

        console.log("Result:", result.type);

        if (result.type === "success" && result.url) {
          console.log("Success URL:", result.url);
          // Supabase devuelve tokens en el hash fragment (#)
          const url = new URL(result.url);
          const hashParams = new URLSearchParams(url.hash.substring(1));

          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");

          if (accessToken && refreshToken) {
            console.log("Setting session...");
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            // Esperar un momento para que la sesión se establezca completamente
            await new Promise((resolve) => setTimeout(resolve, 500));
            // Forzar un refresh para asegurar que la sesión está lista
            await supabase.auth.refreshSession();
            console.log("Session ready!");
          }
        }
      }
    } catch (error) {
      console.error("Error signing in:", error);
      Alert.alert("Error", String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-field-grass" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-1 items-center justify-center px-8">
        {/* Logo/Title */}
        <View className="items-center mb-12">
          <Text className="text-6xl mb-4">⚽</Text>
          <Text className="text-5xl font-bold text-white tracking-tight">
            FUCHIBOL
          </Text>
          <Text className="text-white/80 text-lg mt-2 text-center">
            Organiza tus partidos de futbol 5
          </Text>
        </View>

        {/* Features */}
        <View className="w-full max-w-sm mb-12">
          <View className="flex-row items-center mb-4">
            <Text className="text-2xl mr-3">📅</Text>
            <Text className="text-white text-base">
              Agenda partidos facilmente
            </Text>
          </View>
          <View className="flex-row items-center mb-4">
            <Text className="text-2xl mr-3">✅</Text>
            <Text className="text-white text-base">Confirma tu asistencia</Text>
          </View>
          <View className="flex-row items-center mb-4">
            <Text className="text-2xl mr-3">🥅</Text>
            <Text className="text-white text-base">
              El ultimo en confirmar... al arco!
            </Text>
          </View>
        </View>
      </View>

      {/* Login Button */}
      <View className="px-8 pb-12">
        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          className="bg-white rounded-full py-4 px-8 flex-row items-center justify-center shadow-lg active:bg-gray-100"
        >
          {loading ? (
            <ActivityIndicator color="#2d8a3e" />
          ) : (
            <>
              <Text className="text-2xl mr-3">G</Text>
              <Text className="text-gray-800 font-semibold text-lg">
                Continuar con Google
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text className="text-white/60 text-center text-sm mt-4">
          Al continuar, aceptas nuestros terminos de servicio
        </Text>
      </View>
    </SafeAreaView>
  );
}
