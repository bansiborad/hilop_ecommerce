import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/core/api/client';
import { hilopTheme } from '@/theme/hilopTheme';
import type { RootStackParamList } from '@/app/navigation/AppNavigation';

type P = RouteProp<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { params } = useRoute<P>();

  const { data, isPending } = useQuery({
    queryKey: ['product', params.slug],
    queryFn: async () => {
      const res = await api.get(`/products/${params.slug}`);
      return res.data.data.product as {
        name: string;
        description: string;
        specifications: Array<{ label: string; value: string }>;
        variants: Array<{ sku: string; name: string; price: number }>;
      };
    },
  });

  if (isPending || !data) {
    return (
      <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black, paddingTop: insets.top }}>
        <Text style={{ color: hilopTheme.colors.textSecondary, padding: 24 }}>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: hilopTheme.colors.black }}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 48, paddingHorizontal: hilopTheme.spacing.md }}
    >
      <Text style={{ color: hilopTheme.colors.white, fontSize: 28, fontWeight: '700' }}>{data.name}</Text>
      <Text style={{ color: hilopTheme.colors.brand, fontSize: 22, fontWeight: '600', marginTop: 12 }}>
        ${data.variants[0]?.price?.toLocaleString() ?? '—'}
      </Text>
      <Text style={{ color: hilopTheme.colors.textSecondary, marginTop: 20, lineHeight: 24 }}>{data.description}</Text>
      <Text style={{ color: hilopTheme.colors.white, marginTop: 28, fontSize: 18, fontWeight: '600' }}>Specifications</Text>
      {data.specifications?.map((s) => (
        <View
          key={s.label}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: hilopTheme.colors.border,
          }}
        >
          <Text style={{ color: hilopTheme.colors.textSecondary }}>{s.label}</Text>
          <Text style={{ color: hilopTheme.colors.white, maxWidth: '55%' }}>{s.value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
