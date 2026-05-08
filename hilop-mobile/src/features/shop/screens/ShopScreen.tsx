import React, { useEffect, useState } from 'react';
import { FlatList, Text, TextInput, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/core/api/client';
import { hilopTheme } from '@/theme/hilopTheme';
import type { RootStackParamList } from '@/app/navigation/AppNavigation';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ShopScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<Nav>();
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setQ(input), 350);
    return () => clearTimeout(t);
  }, [input]);

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['products', q],
    queryFn: async () => {
      const res = await api.get('/products', { params: { q: q || undefined, limit: 30 } });
      return res.data.data.data as Array<{
        id: string;
        name: string;
        slug: string;
        variants?: Array<{ price: number }>;
      }>;
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: hilopTheme.spacing.md, paddingBottom: 12 }}>
        <Text style={{ color: hilopTheme.colors.white, fontSize: 26, fontWeight: '700', marginBottom: 12 }}>Browse</Text>
        <TextInput
          placeholder="Search watches, collections…"
          placeholderTextColor={hilopTheme.colors.textSecondary}
          onChangeText={setInput}
          value={input}
          style={{
            backgroundColor: hilopTheme.colors.surface,
            borderRadius: hilopTheme.radius.md,
            paddingHorizontal: 16,
            paddingVertical: 12,
            color: hilopTheme.colors.white,
            borderWidth: 1,
            borderColor: hilopTheme.colors.border,
          }}
        />
      </View>
      <FlatList
        data={data ?? []}
        keyExtractor={(i) => i.id}
        refreshing={isFetching}
        onRefresh={() => refetch()}
        contentContainerStyle={{ paddingHorizontal: hilopTheme.spacing.md, paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={{ color: hilopTheme.colors.textSecondary, textAlign: 'center', marginTop: 40 }}>
            {isFetching ? 'Searching…' : 'No pieces yet. Start the API & seed catalog.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => nav.navigate('ProductDetail', { slug: item.slug })}
            style={{
              paddingVertical: 16,
              borderBottomWidth: 1,
              borderBottomColor: hilopTheme.colors.border,
            }}
          >
            <Text style={{ color: hilopTheme.colors.white, fontSize: 17, fontWeight: '600' }}>{item.name}</Text>
            <Text style={{ color: hilopTheme.colors.brand, marginTop: 4 }}>
              ${item.variants?.[0]?.price?.toLocaleString() ?? '—'}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
