import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/core/api/client';
import { useAuthStore } from '@/core/store/authStore';
import { hilopTheme } from '@/theme/hilopTheme';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type Form = z.infer<typeof schema>;

export function LoginScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const nav = useNavigation();
  const setSession = useAuthStore((s) => s.setSession);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    const { data } = await api.post('/auth/login', values);
    setSession({
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken,
      user: data.data.user,
    });
    nav.goBack();
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: hilopTheme.colors.black }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: hilopTheme.spacing.md, flex: 1 }}>
        <Text style={{ color: hilopTheme.colors.white, fontSize: 28, fontWeight: '700' }}>Welcome back</Text>
        <Text style={{ color: hilopTheme.colors.textSecondary, marginTop: 8 }}>
          Secure access to orders and concierge services.
        </Text>
        <View style={{ marginTop: 32, gap: 16 }}>
          <View>
            <Text style={{ color: hilopTheme.colors.textSecondary, marginBottom: 8 }}>Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="you@email.com"
                  placeholderTextColor={hilopTheme.colors.textSecondary}
                  style={{
                    backgroundColor: hilopTheme.colors.surface,
                    borderRadius: hilopTheme.radius.md,
                    padding: 14,
                    color: hilopTheme.colors.white,
                    borderWidth: 1,
                    borderColor: errors.email ? hilopTheme.colors.danger : hilopTheme.colors.border,
                  }}
                />
              )}
            />
          </View>
          <View>
            <Text style={{ color: hilopTheme.colors.textSecondary, marginBottom: 8 }}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  secureTextEntry
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  style={{
                    backgroundColor: hilopTheme.colors.surface,
                    borderRadius: hilopTheme.radius.md,
                    padding: 14,
                    color: hilopTheme.colors.white,
                    borderWidth: 1,
                    borderColor: errors.password ? hilopTheme.colors.danger : hilopTheme.colors.border,
                  }}
                />
              )}
            />
          </View>
        </View>
        <Pressable
          onPress={onSubmit}
          style={{
            marginTop: 28,
            backgroundColor: hilopTheme.colors.brand,
            borderRadius: hilopTheme.radius.md,
            paddingVertical: 14,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: hilopTheme.colors.black, fontWeight: '700', fontSize: 16 }}>Sign in</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
