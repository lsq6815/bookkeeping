import '../global.css';
import { useEffect, useState } from 'react';
import { Platform, ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from '@expo-google-fonts/zcool-kuaile/useFonts';
import { ZCOOLKuaiLe_400Regular } from '@expo-google-fonts/zcool-kuaile/400Regular';
import { db, warmUpDatabase } from '@/lib/db';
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

function AppLayout() {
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
          name="transaction/edit"
          options={{ presentation: 'modal', title: '编辑账单' }}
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

export default function RootLayout() {
  const [databaseReady, setDatabaseReady] = useState(
    Platform.OS !== 'web'
  );

  useEffect(() => {
    if (databaseReady) {
      return;
    }

    let cancelled = false;
    void warmUpDatabase()
      .catch(() => {
        // 预热失败时继续挂载，让迁移过程统一处理数据库错误
      })
      .finally(() => {
        if (!cancelled) {
          setDatabaseReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [databaseReady]);

  if (!databaseReady) {
    return <BootScreen />;
  }

  return <AppLayout />;
}
