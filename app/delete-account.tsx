import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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
import { ConfirmDialog } from '@/components/besqaa/ConfirmDialog';
import { Field } from '@/components/besqaa/Field';
import { useAuth } from '@/lib/auth';
import { theme } from '@/lib/theme';

const DELETED = [
  'Your profile — name, email, phone and GST number',
  'Saved addresses',
  'Saved products and your cart',
  'Buyback details',
  'Profile photo',
  'Product queries you sent',
];

// In-app account deletion (Google Play requirement). The password is
// re-confirmed on the server before anything is deleted.
export default function DeleteAccount() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  function askToConfirm() {
    setError('');
    if (!password) {
      setError('Enter your password to continue');
      return;
    }
    setConfirming(true);
  }

  async function doDelete() {
    setDeleting(true);
    try {
      await deleteAccount(password);
      setConfirming(false);
      router.replace({
        pathname: '/(auth)/login',
        params: { notice: 'Your Besqaa account has been deleted.' },
      });
    } catch (e: any) {
      setConfirming(false);
      setError(e.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={theme.colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Delete account</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.iconWrap}>
          <Ionicons name="trash-outline" size={36} color={theme.colors.danger} />
        </View>
        <Text style={styles.title}>Delete your Besqaa account?</Text>
        <Text style={styles.subtitle}>
          This permanently deletes your account. It can&apos;t be undone.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>What gets deleted</Text>
          {DELETED.map((item) => (
            <View key={item} style={styles.listRow}>
              <Ionicons name="close-circle" size={18} color={theme.colors.danger} />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>What we keep</Text>
          <Text style={styles.keepText}>
            Past orders and payment records are kept for the period required by Indian tax law,
            but they are no longer linked to your account.
          </Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={{ marginTop: 20 }}>
          <Field
            label="Confirm with your password"
            icon="lock-closed-outline"
            placeholder="Password"
            secureTextEntry={!showPass}
            value={password}
            onChangeText={setPassword}
            rightIcon={showPass ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPass((s) => !s)}
          />
        </View>

        <Pressable style={styles.deleteBtn} onPress={askToConfirm} disabled={deleting}>
          <Ionicons name="trash-outline" size={20} color={theme.colors.white} />
          <Text style={styles.deleteText}>Delete my account</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} style={{ marginTop: 18 }}>
          <Text style={styles.cancel}>Keep my account</Text>
        </Pressable>
      </ScrollView>

      <ConfirmDialog
        visible={confirming}
        destructive
        icon="trash-outline"
        title="Delete account permanently?"
        message="You'll be signed out, and your profile, addresses and saved items can't be recovered."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirming(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: theme.colors.white, fontSize: 18, fontWeight: '800' },
  iconWrap: {
    alignSelf: 'center',
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: theme.colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  title: {
    color: theme.colors.white,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    borderRadius: theme.radius.md,
    padding: 16,
    marginTop: 18,
  },
  cardTitle: { color: theme.colors.white, fontSize: 15, fontWeight: '800', marginBottom: 10 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  listText: { flex: 1, color: theme.colors.textMuted, fontSize: 14 },
  keepText: { color: theme.colors.textMuted, fontSize: 14, lineHeight: 21 },
  error: {
    color: theme.colors.danger,
    backgroundColor: theme.colors.dangerSoft,
    padding: 12,
    borderRadius: 12,
    textAlign: 'center',
    marginTop: 18,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.danger,
    marginTop: 8,
  },
  deleteText: { color: theme.colors.white, fontSize: 16, fontWeight: '800' },
  cancel: { color: theme.colors.gold, fontWeight: '800', textAlign: 'center' },
});
