import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

type AttendanceButtonProps = {
  isConfirmed: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => Promise<void>;
  disabled?: boolean;
};

export function AttendanceButton({
  isConfirmed,
  onConfirm,
  onCancel,
  disabled,
}: AttendanceButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePress = async () => {
    setLoading(true);
    try {
      if (isConfirmed) {
        await onCancel();
      } else {
        await onConfirm();
      }
    } catch (error) {
      console.error("Error updating attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      className={`py-4 px-8 rounded-full mx-4 mb-4 ${
        isConfirmed
          ? "bg-red-500 active:bg-red-600"
          : "bg-emerald-500 active:bg-emerald-600"
      } ${disabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className="text-white text-center font-bold text-lg">
          {isConfirmed ? "Cancelar asistencia" : "¡VOY!"}
        </Text>
      )}
    </TouchableOpacity>
  );
}
