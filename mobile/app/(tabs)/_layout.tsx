import { Tabs } from "expo-router";

import Feather from "@expo/vector-icons/Feather";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="home"
        options={{
          title: "Главная",
          tabBarIcon: () => <Feather name="home" size={24} color="black" />,
        }}
      />
      <Tabs.Screen
        name="programms"
        options={{
          title: "Программы",
          tabBarIcon: () => <Feather name="list" size={24} color="black" />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Прогресс",
          tabBarIcon: () => (
            <Feather name="bar-chart" size={24} color="black" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Профиль",
          tabBarIcon: () => <Feather name="user" size={24} color="black" />,
        }}
      />
    </Tabs>
  );
}
