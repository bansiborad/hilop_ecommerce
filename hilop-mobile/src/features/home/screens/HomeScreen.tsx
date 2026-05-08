import React from 'react';
import {
  Image,
  ScrollView,
  Text,
  View,
  Pressable,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/core/api/client';
import { hilopTheme } from '@/theme/hilopTheme';
import type { RootStackParamList } from '@/app/navigation/AppNavigation';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { width } = Dimensions.get('window');

  const { data, isPending } = useQuery({
    queryKey: ['home-sections'],
    queryFn: async () => {
      const res = await api.get('/products/home');
      return res.data.data as {
        featured: Array<{ _id: string; name: string; slug: string; variants?: Array<{ price: number }> }>;
        newArrivals: Array<{ _id: string; name: string; slug: string; ratingAvg?: number }>;
      };
    },
  });

  const featured = data?.featured ?? [];
  const arrivals = data?.newArrivals ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black, paddingTop: insets.top }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ paddingHorizontal: hilopTheme.spacing.md }}>
          <Image
            source={require('@/assets/hilop-logo.png')}
            style={{ width: 140, height: 42, resizeMode: 'contain', marginBottom: hilopTheme.spacing.lg }}
          />
          <View
            style={{
              borderRadius: hilopTheme.radius.lg,
              overflow: 'hidden',
              backgroundColor: hilopTheme.colors.surface,
              borderWidth: 1,
              borderColor: hilopTheme.colors.brandMuted,
              minHeight: 220,
              marginBottom: hilopTheme.spacing.lg,
            }}
          >
            <View
              style={{
                padding: hilopTheme.spacing.lg,
                backgroundColor: hilopTheme.colors.brandMuted,
              }}
            >
              <Text style={{ color: hilopTheme.colors.brandLight, fontSize: 11, letterSpacing: 3, marginBottom: 8 }}>
                SWISS CRAFT · MODERN SILHOUETTE
              </Text>
              <Text style={{ color: hilopTheme.colors.white, fontSize: 28, fontWeight: '700', letterSpacing: -0.5 }}>
                Time, elevated.
              </Text>
              <Text
                style={{
                  color: hilopTheme.colors.textSecondary,
                  fontSize: 15,
                  marginTop: 10,
                  lineHeight: 22,
                  maxWidth: width - 80,
                }}
              >
                Hilop pairs precision mechanics with a calm, architectural aesthetic — lime signature, deep black
                ceramics.
              </Text>
              <Pressable
                onPress={() => navigation.navigate('MainTabs', { screen: 'Browse' })}
                style={{
                  marginTop: 20,
                  alignSelf: 'flex-start',
                  backgroundColor: hilopTheme.colors.brand,
                  paddingHorizontal: 22,
                  paddingVertical: 12,
                  borderRadius: hilopTheme.radius.md,
                }}
              >
                <Text style={{ color: hilopTheme.colors.black, fontWeight: '700' }}>Discover</Text>
              </Pressable>
            </View>
          </View>

          <Text style={{ color: hilopTheme.colors.white, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>
            Featured
          </Text>
          {isPending ? (
            <Text style={{ color: hilopTheme.colors.textSecondary }}>Loading collection…</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -hilopTheme.spacing.md }}>
              {featured.map((p) => (
                <Pressable
                  key={p._id}
                  onPress={() => navigation.navigate('ProductDetail', { slug: p.slug })}
                  style={{
                    width: width * 0.5,
                    marginLeft: hilopTheme.spacing.md,
                    marginRight: 4,
                    borderRadius: hilopTheme.radius.md,
                    backgroundColor: hilopTheme.colors.surfaceElevated,
                    borderWidth: 1,
                    borderColor: hilopTheme.colors.border,
                    padding: hilopTheme.spacing.md,
                  }}
                >
                  <Text style={{ color: hilopTheme.colors.white, fontWeight: '600' }} numberOfLines={2}>
                    {p.name}
                  </Text>
                  <Text style={{ color: hilopTheme.colors.brand, marginTop: 8, fontWeight: '700' }}>
                    ${p.variants?.[0]?.price?.toLocaleString() ?? '—'}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <Text
            style={{
              color: hilopTheme.colors.white,
              fontSize: 20,
              fontWeight: '600',
              marginTop: hilopTheme.spacing.xl,
              marginBottom: 12,
            }}
          >
            New arrivals
          </Text>
          {arrivals.map((p) => (
            <Pressable
              key={p._id}
              onPress={() => navigation.navigate('ProductDetail', { slug: p.slug })}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: hilopTheme.colors.border,
              }}
            >
              <Text style={{ color: hilopTheme.colors.white, flex: 1, paddingRight: 12 }} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={{ color: hilopTheme.colors.textSecondary, fontSize: 13 }}>
                ★ {p.ratingAvg?.toFixed(1) ?? '—'}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
