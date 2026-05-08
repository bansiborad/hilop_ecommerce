import React from 'react';
import { View } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  type NavigatorScreenParams,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '@/core/store/authStore';
import { hilopTheme } from '@/theme/hilopTheme';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { ShopScreen } from '@/features/shop/screens/ShopScreen';
import { CartScreen } from '@/features/cart/screens/CartScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { ProductDetailScreen } from '@/features/product/screens/ProductDetailScreen';

export type MainTabParamList = {
  Home: undefined;
  Browse: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Login: undefined;
  ProductDetail: { slug: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: hilopTheme.colors.black,
    card: hilopTheme.colors.surface,
    text: hilopTheme.colors.white,
    border: hilopTheme.colors.border,
    primary: hilopTheme.colors.brand,
  },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: hilopTheme.colors.surface,
          borderTopColor: hilopTheme.colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: hilopTheme.colors.brand,
        tabBarInactiveTintColor: hilopTheme.colors.textSecondary,
      }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Browse" component={ShopScreen} />
      <Tabs.Screen name="Cart" component={CartScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function AppNavigation(): React.JSX.Element {
  const hydrated = useAuthStore((s) => s.hydrated);

  React.useEffect(() => {
    useAuthStore.getState().hydrateFromStorage();
  }, []);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black }} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            headerShown: true,
            title: 'Sign in',
            headerTintColor: hilopTheme.colors.brand,
            headerStyle: { backgroundColor: hilopTheme.colors.black },
            headerTitleStyle: { color: hilopTheme.colors.white, fontWeight: '600' },
          }}
        />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{
            headerShown: true,
            title: 'Piece',
            headerTintColor: hilopTheme.colors.brand,
            headerStyle: { backgroundColor: hilopTheme.colors.black },
            headerTitleStyle: { color: hilopTheme.colors.white, fontWeight: '600' },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
