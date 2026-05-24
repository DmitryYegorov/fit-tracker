import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="programs" />
      <Stack.Screen name="progress" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
