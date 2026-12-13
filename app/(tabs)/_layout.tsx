import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors } from '@/lib/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.peach[500],
        tabBarInactiveTintColor: colors.cocoa[400],
        tabBarStyle: {
          backgroundColor: colors.cream[50],
          borderTopColor: colors.cream[200],
          height: 66,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '账单',
          tabBarIcon: ({ focused }) => (
            <View
              className={`h-8 w-8 items-center justify-center rounded-full ${
                focused ? 'bg-peach-100' : 'bg-transparent'
              }`}
            >
              <AppText className="text-lg">📒</AppText>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: '分类',
          tabBarIcon: ({ focused }) => (
            <View
              className={`h-8 w-8 items-center justify-center rounded-full ${
                focused ? 'bg-peach-100' : 'bg-transparent'
              }`}
            >
              <AppText className="text-lg">🏷️</AppText>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
