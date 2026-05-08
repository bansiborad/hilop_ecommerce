import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/core/store/authStore';
import { hilopTheme } from '@/theme/hilopTheme';
import type { RootStackParamList } from '@/app/navigation/AppNavigation';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  return (
    <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black, paddingTop: insets.top }}>
      <View style={{ padding: hilopTheme.spacing.md }}>
        <Text style={{ color: hilopTheme.colors.white, fontSize: 26, fontWeight: '700' }}>Profile</Text>
        {accessToken && user ? (
          <Text style={{ color: hilopTheme.colors.textSecondary, marginTop: 12 }}>
            {user.firstName} {user.lastName} · {user.email}
          </Text>
        ) : (
          <>
            <Text style={{ color: hilopTheme.colors.textSecondary, marginTop: 12 }}>
              Sign in to sync orders, wishlist, and concierge preferences.
            </Text>
            <Pressable
              onPress={() => nav.navigate('Login')}
              style={{
                marginTop: 20,
                alignSelf: 'flex-start',
                backgroundColor: hilopTheme.colors.brand,
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: hilopTheme.radius.md,
              }}
            >
              <Text style={{ color: hilopTheme.colors.black, fontWeight: '700' }}>Sign in</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
