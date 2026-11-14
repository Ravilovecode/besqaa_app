import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field } from '@/components/besqaa/Field';
import { PrimaryButton } from '@/components/besqaa/PrimaryButton';
import { useAuth } from '@/lib/auth';
import { theme } from '@/lib/theme';

export default function Verify() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { verifyOtp, resendOtp } = useAuth();
  const params = useLocalSearchParams<{
    pendingId: string;
    email: string;
    devEmailOtp?: string;
  }>();

  // Accounts are verified via the code emailed to them (phone isn't verified).
  const [emailOtp, setEmailOtp] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  // Outside production the backend echoes the OTP so the flow is testable.
  const [devOtp, setDevOtp] = useState(params.devEmailOtp || '');

  async function handleVerify() {
    setError('');
    if (!emailOtp.trim()) {
      setError('Enter the 6-digit code from your email');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp(params.pendingId, { emailOtp: emailOtp.trim() });
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError('');
    try {
      const fresh = await resendOtp(params.pendingId);
      if (fresh?.email) setDevOtp(fresh.email);
      setInfo('New code sent to your email');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 28 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.iconWrap}>
          <Ionicons name="shield-checkmark" size={40} color={theme.colors.gold} />
        </View>
        <Text style={styles.title}>Verify your account</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{'\n'}
          <Text style={styles.highlight}>{params.email}</Text>
        </Text>
        <Text style={styles.spamHint}>Can&apos;t find it? Check your spam folder.</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {info ? <Text style={styles.info}>{info}</Text> : null}

        <View style={{ marginTop: 20 }}>
          <Field
            label="Email OTP"
            icon="mail-outline"
            placeholder="6-digit code from email"
            keyboardType="number-pad"
            maxLength={6}
            value={emailOtp}
            onChangeText={setEmailOtp}
          />
        </View>

        {/* Dev helper — the backend only echoes the code outside production. */}
        {devOtp ? <Text style={styles.devHint}>DEV · email OTP: {devOtp}</Text> : null}

        <PrimaryButton
          title="Verify & continue  →"
          onPress={handleVerify}
          loading={loading}
          style={{ marginTop: 16 }}
        />

        <Pressable onPress={handleResend} disabled={resending} style={{ marginTop: 22 }}>
          <Text style={styles.resend}>{resending ? 'Sending…' : "Didn't get a code? Resend"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 26, flexGrow: 1, backgroundColor: theme.colors.bg },
  iconWrap: {
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: theme.colors.goldSoft,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  title: { color: theme.colors.white, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },
  highlight: { color: theme.colors.text, fontWeight: '700' },
  spamHint: { color: theme.colors.textDim, fontSize: 12, textAlign: 'center', marginTop: 8 },
  error: {
    color: theme.colors.danger,
    backgroundColor: theme.colors.dangerSoft,
    padding: 12,
    borderRadius: 12,
    textAlign: 'center',
    marginTop: 16,
  },
  info: {
    color: theme.colors.success,
    backgroundColor: 'rgba(78,199,142,0.12)',
    padding: 12,
    borderRadius: 12,
    textAlign: 'center',
    marginTop: 16,
  },
  devHint: { color: theme.colors.textDim, fontSize: 12, textAlign: 'center', marginTop: 4 },
  resend: { color: theme.colors.gold, fontWeight: '800', textAlign: 'center' },
});
