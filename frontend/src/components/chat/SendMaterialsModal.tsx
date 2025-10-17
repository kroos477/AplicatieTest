import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  conversationId: string;
  projectId?: string;
  onSuccess: () => void;
}

export default function SendMaterialsModal({ 
  visible, 
  onClose, 
  conversationId, 
  projectId,
  onSuccess 
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Eroare', 'Te rog introdu numele');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Eroare', 'Te rog introdu un email valid');
      return;
    }
    if (!phone.trim() || phone.length < 10) {
      Alert.alert('Eroare', 'Te rog introdu un telefon valid (min 10 cifre)');
      return;
    }

    setLoading(true);

    try {
      // Create materials request (in-app system)
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'USER_ID', // TODO: Get from auth context
          projectId: projectId || 'PROJECT_ID', // TODO: Get from context
          conversationId,
          userContact: { name, email, phone },
          source: 'chat'
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          '✅ Cerere Creată!',
          `Cererea ${data.request.requestNumber} a fost trimisă!\n\n` +
          `📦 ${data.request.materials.length} materiale\n` +
          `📧 Vindem-Ieftin va răspunde în 24-48h\n` +
          `💰 Comision platformă: 6%\n\n` +
          `Poți urmări statusul în secțiunea "Cereri Materiale"`,
          [{ text: 'OK', onPress: () => { onSuccess(); onClose(); } }]
        );
      } else {
        throw new Error(data.error || 'Eroare la trimitere');
      }

    } catch (error: any) {
      console.error('Error sending materials:', error);
      Alert.alert('Eroare', error.message || 'Nu s-a putut trimite cererea. Te rog încearcă din nou.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.header}
          >
            <Text style={styles.headerTitle}>📦 Trimite către Vindem-Ieftin</Text>
            <Text style={styles.headerSubtitle}>
              Vei primi o ofertă personalizată în 48h
            </Text>
          </LinearGradient>

          <ScrollView style={styles.content}>
            {/* Info Box */}
            <View style={styles.infoBox}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>Cum funcționează:</Text>
                <Text style={styles.infoDescription}>
                  1. AI va genera lista de materiale din conversație{'\n'}
                  2. Lista va fi trimisă via email către Vindem-Ieftin{'\n'}
                  3. Vei fi contactat în maxim 48h cu oferta{'\n'}
                  4. Comision platformă: 6% (inclus în factură)
                </Text>
              </View>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Text style={styles.formTitle}>Date de Contact</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Nume Complet *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Ion Popescu"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: ion@example.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Telefon *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 0722123456"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.noteBox}>
                <Text style={styles.noteText}>
                  * Datele tale vor fi trimise către Vindem-Ieftin.ro pentru procesarea comenzii.
                  Vezi <Text style={styles.noteLink}>Politica de Confidențialitate</Text>
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelText}>Anulează</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sendButton, loading && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={loading}
            >
              <LinearGradient
                colors={loading 
                  ? [theme.colors.gray[400], theme.colors.gray[500]]
                  : [theme.colors.primary[500], theme.colors.primary[600]]
                }
                style={styles.sendGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.sendText}>📧 Trimite Cerere</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '90%',
    ...theme.shadows.xl,
  },
  header: {
    padding: theme.spacing.xl,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
  },
  headerTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    maxHeight: 450,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary[50],
    padding: theme.spacing.lg,
    margin: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.secondary[500],
  },
  infoIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.secondary[900],
    marginBottom: theme.spacing.xs,
  },
  infoDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.secondary[800],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.sm,
  },
  form: {
    padding: theme.spacing.xl,
  },
  formTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  inputContainer: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
  },
  noteBox: {
    backgroundColor: theme.colors.warning[50],
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
  },
  noteText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.warning[800],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.xs,
  },
  noteLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  actions: {
    flexDirection: 'row',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  cancelText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  sendButton: {
    flex: 2,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});
