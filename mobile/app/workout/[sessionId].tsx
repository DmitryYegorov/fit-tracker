import { useLocalSearchParams } from "expo-router";
import { View, Text } from "react-native";

export default function WorkoutScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  return (
    <View>
      <Text>Тренировка: {sessionId}</Text>
    </View>
  );
}