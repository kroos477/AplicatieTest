import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Input from '@/src/components/common/Input';
import Button from '@/src/components/common/Button';
import { authService } from '@/src/services/authService';
import { useAuthStore } from '@/src/store/authStore';

export default function SignupScreen() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    userType: 'individual',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear error pentru câmpul curent
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const validate = () => {
    const newErrors: any = {};
    
    if (!formData.firstName) {
      newErrors.firstName = 'Numele este obligatoriu';
    }
    
    if (!formData.lastName) {
      newErrors.lastName = 'Prenumele este obligatoriu';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email-ul este obligatoriu';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Parola este obligatorie';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Parola trebuie să aibă minim 6 caractere';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Parolele nu coincid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    
    setLoading(true);
    try {
      const { confirmPassword, ...registerData } = formData;
      const response = await authService.register(registerData);
      
      await setUser(response.user, response.token);
      
      // Navigation se face automat via _layout.tsx
      
    } catch (error: any) {
      Alert.alert('Eroare', error.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.logoContainer}
            >
              <Text style={styles.logo}>🏗️</Text>
            </LinearGradient>
            <Text style={styles.title}>Creează cont</Text>
            <Text style={styles.subtitle}>
              Începe să construiești mai inteligent
            </Text>
          </View>

          {/* User Type Selector */}
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                formData.userType === 'individual' && styles.typeButtonActive,
              ]}
              onPress={() => updateField('userType', 'individual')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  formData.userType === 'individual' && styles.typeButtonTextActive,
                ]}
              >
                👤 Persoană fizică
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.typeButton,
                formData.userType === 'company' && styles.typeButtonActive,
              ]}
              onPress={() => updateField('userType', 'company')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  formData.userType === 'company' && styles.typeButtonTextActive,
                ]}
              >
                🏢 Persoană juridică
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Nume"
              value={formData.firstName}
              onChangeText={(text) => updateField('firstName', text)}
              placeholder="Popescu"
              error={errors.firstName}
              icon="👤"
            />

            <Input
              label="Prenume"
              value={formData.lastName}
              onChangeText={(text) => updateField('lastName', text)}
              placeholder="Ion"
              error={errors.lastName}
              icon="👤"
            />

            <Input
              label="Email"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
              placeholder="exemplu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
              icon="📧"
            />

            <Input
              label="Telefon (opțional)"
              value={formData.phone}
              onChangeText={(text) => updateField('phone', text)}
              placeholder="0712345678"
              keyboardType="phone-pad"
              icon="📱"
            />

            <Input
              label="Parolă"
              value={formData.password}
              onChangeText={(text) => updateField('password', text)}
              placeholder="Minim 6 caractere"
              secureTextEntry
              error={errors.password}
              icon="🔒"
            />

            <Input
              label="Confirmă parola"
              value={formData.confirmPassword}
              onChangeText={(text) => updateField('confirmPassword', text)}
              placeholder="Rescrie parola"
              secureTextEntry
              error={errors.confirmPassword}
              icon="🔒"
            />

            <Button
              title="Creează cont"
              onPress={handleSignup}
              loading={loading}
            />
          </View>

          {/* Terms */}
          <Text style={styles.terms}>
            Prin crearea contului, ești de acord cu{' '}
            <Text style={styles.termsLink}>Termenii și Condițiile</Text> și{' '}
            <Text style={styles.termsLink}>Politica de Confidențialitate</Text>
          </Text>

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Ai deja cont? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Autentifică-te</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  typeButtonTextActive: {
    color: '#10B981',
  },
  form: {
    marginBottom: 16,
  },
  terms: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 18,
  },
  termsLink: {
    color: '#10B981',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  footerText: {
    color: '#6B7280',
    fontSize: 14,
  },
  footerLink: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
});