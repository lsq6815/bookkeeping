import type { ReactNode } from 'react';

jest.mock('react-native-safe-area-context', () => {
  const h = require('react').createElement;
  const { View } = require('react-native');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };

  return {
    SafeAreaView: ({ children, ...props }: { children?: ReactNode }) =>
      h(View, props, children),
    SafeAreaProvider: ({ children }: { children?: ReactNode }) =>
      h(View, null, children),
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { insets, frame },
  };
});

jest.mock('expo-router', () => {
  const h = require('react').createElement;
  const { View } = require('react-native');

  const Stack = ({ children }: { children?: ReactNode }) =>
    h(View, { testID: 'stack' }, children);
  Stack.Screen = () => null;

  const Tabs = ({ children }: { children?: ReactNode }) =>
    h(View, { testID: 'tabs' }, children);
  Tabs.Screen = ({
    options,
  }: {
    options?: {
      tabBarIcon?: (args: { focused: boolean }) => unknown;
    };
  }) =>
    h(
      View,
      null,
      options?.tabBarIcon?.({ focused: true }),
      options?.tabBarIcon?.({ focused: false })
    );

  return {
    useRouter: jest.fn(() => ({
      push: jest.fn(),
      back: jest.fn(),
      replace: jest.fn(),
    })),
    useLocalSearchParams: jest.fn(() => ({})),
    Stack,
    Tabs,
  };
});

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

jest.mock('@expo-google-fonts/zcool-kuaile/useFonts', () => ({
  useFonts: jest.fn(() => [true, null]),
}));

jest.mock('@expo-google-fonts/zcool-kuaile/400Regular', () => ({
  ZCOOLKuaiLe_400Regular: {},
}));

jest.mock('drizzle-orm/expo-sqlite/migrator', () => ({
  useMigrations: jest.fn(() => ({ success: true, error: null })),
}));

const { Keyboard } = require('react-native');

jest.spyOn(Keyboard, 'addListener').mockImplementation(
  () =>
    ({
      remove: jest.fn(),
    }) as unknown as ReturnType<typeof Keyboard.addListener>
);
