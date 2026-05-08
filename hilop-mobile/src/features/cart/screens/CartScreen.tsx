import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/core/api/client';
import { getStorage, storageKeys } from '@/core/storage/mmkv';
import { hilopTheme } from '@/theme/hilopTheme';

export function CartScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();

  const { data } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      if (getStorage().getString(storageKeys.guestId) == null) {
        const id = `gst_${Math.random().toString(36).slice(2)}`;
        getStorage().set(storageKeys.guestId, id);
      }
      const res = await api.get('/cart', {
        headers: { 'x-guest-id': getStorage().getString(storageKeys.guestId)! },
      });
      return res.data.data.cart as {
        items: Array<{ variantSku: string; quantity: number; unitPrice: number }>;
      };
    },
  });

  const count = data?.items?.length ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: hilopTheme.colors.black, paddingTop: insets.top }}>
      <View style={{ padding: hilopTheme.spacing.md }}>
        <Text style={{ color: hilopTheme.colors.white, fontSize: 26, fontWeight: '700' }}>Cart</Text>
        <Text style={{ color: hilopTheme.colors.textSecondary, marginTop: 8 }}>
          {count === 0
            ? 'Your selection is empty. Add a timepiece from Browse.'
            : `${count} item(s) — checkout flow hooks to Stripe / Razorpay on the API.`}
        </Text>
      </View>
    </View>
  );
}
