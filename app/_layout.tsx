import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from '@expo-google-fonts/zcool-kuaile/useFonts';
import { ZCOOLKuaiLe_400Regular } from '@expo-google-fonts/zcool-kuaile/400Regular';
import { db } from '@/lib/db';
import migrations from '@/lib/db/migrations/migrations';
import { loadCategories } from '@/lib/load-categories';
import { colors, fontFamily } from '@/lib/theme';

function BootScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.cream[50],
      }}
    >
      <ActivityIndicator color={colors.peach[500]} />
    </View>
  );
}

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts({ ZCOOLKuaiLe_400Regular });

  useEffect(() => {
    if (success) {
      void loadCategories();
    }
  }, [success]);

  if (error || fontError) {
    return <BootScreen />;
  }

  if (!success || !fontsLoaded) {
    return <BootScreen />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.cream[50] },
          headerStyle: { backgroundColor: colors.cream[50] },
          headerShadowVisible: false,
          headerTintColor: colors.cocoa[900],
          headerTitleStyle: {
            fontFamily: fontFamily.display,
            color: colors.cocoa[900],
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="transaction/new"
          options={{ presentation: 'modal', title: '记一笔' }}
        />
        <Stack.Screen
          name="category/edit"
          options={{ presentation: 'modal', title: '分类' }}
        />
        <Stack.Screen
          name="design-system"
          options={{ title: '设计系统' }}
        />
      </Stack>
    </>
  );
}
