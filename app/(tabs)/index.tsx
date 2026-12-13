import { View, Text } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold text-gray-900">记账应用</Text>
      <Text className="mt-4 text-base text-gray-500">欢迎使用！</Text>
    </View>
  );
}
