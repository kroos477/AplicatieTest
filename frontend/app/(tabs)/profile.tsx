import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/src/store/authStore';
import { theme } from '@/src/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isGuest, logout } = useAuthStore();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Deconectare',
      'Ești sigur că vrei să te deconectezi?',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Deconectează',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      section: 'Cont',
      items: [
        { icon: '👤', title: 'Editează Profilul', onPress: () => {} },
        { icon: '📦', title: 'Cereri Materiale', onPress: () => router.push('/materials-requests/' as any) },
        { icon: '🔔', title: 'Notificări', toggle: true, value: notifications, onToggle: setNotifications },
        { icon: '🔒', title: 'Confidențialitate', onPress: () => {} },
      ],
    },
    {
      section: 'Preferințe',
      items: [
        { icon: '🌙', title: 'Mod Întunecat', toggle: true, value: darkMode, onToggle: setDarkMode },
        { icon: '🌍', title: 'Limba: Română', onPress: () => {} },
      ],
    },
    {
      section: 'Suport',
      items: [
        { icon: '❓', title: 'Ajutor & FAQ', onPress: () => {} },
        { icon: '📧', title: 'Contactează-ne', onPress: () => {} },
        { icon: '⭐', title: 'Evaluează Aplicația', onPress: () => {} },
      ],
    },
    {
      section: 'Legal',
      items: [
        { icon: '📄', title: 'Termeni și Condiții', onPress: () => {} },
        { icon: '🔐', title: 'Politica de Confidențialitate', onPress: () => {} },
      ],
    },
  ];

  if (isGuest) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.guestContainer}>
          <View style={styles.guestIconContainer}>
            <LinearGradient
              colors={[theme.colors.primary[400], theme.colors.primary[600]]}
              style={styles.guestIconGradient}
            >
              <Text style={styles.guestIcon}>🔒</Text>
            </LinearGradient>
          </View>
          <Text style={styles.guestTitle}>Conectează-te</Text>
          <Text style={styles.guestText}>
            Creează un cont gratuit pentru a accesa toate funcțiile și a salva progresul
          </Text>
          
          <TouchableOpacity
            style={styles.guestButton}
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.guestButtonGradient}
            >
              <Text style={styles.guestButtonText}>Creează Cont Gratuit</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.guestLoginButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.guestLoginText}>Am deja cont</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header - Modern */}
        <View style={styles.profileHeader}>
          <View style={styles.profileAvatarContainer}>
            <LinearGradient
              colors={[theme.colors.primary[400], theme.colors.primary[600]]}
              style={styles.profileAvatarGradient}
            >
              <Text style={styles.profileAvatar}>
                {user?.profile.firstName?.charAt(0).toUpperCase()}
                {user?.profile.lastName?.charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
            <TouchableOpacity style={styles.editAvatarButton} activeOpacity={0.8}>
              <View style={styles.editAvatarIcon}>
                <Text style={styles.editAvatarText}>✏️</Text>
              </View>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.profileName}>
            {user?.profile.firstName} {user?.profile.lastName}
          </Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>

        {/* Stats Cards - Compact */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Proiecte</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Oferte</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Salvate</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {menuItems.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.section}</Text>
            <View style={styles.menuItems}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex === section.items.length - 1 && styles.menuItemLast,
                  ]}
                  onPress={item.onPress}
                  disabled={item.toggle}
                  activeOpacity={0.8}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuItemIcon}>
                      <Text style={styles.menuItemIconText}>{item.icon}</Text>
                    </View>
                    <Text style={styles.menuItemTitle}>{item.title}</Text>
                  </View>
                  {item.toggle ? (
                    <Switch
                      value={item.value}
                      onValueChange={item.onToggle}
                      trackColor={{
                        false: theme.colors.gray[300],
                        true: theme.colors.primary[500],
                      }}
                      thumbColor={theme.colors.background.primary}
                    />
                  ) : (
                    <Text style={styles.menuItemArrow}>›</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.9}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Deconectare</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.appVersion}>BuildSmart v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['4xl'],
  },
  
  // Guest State
  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing['3xl'],
  },
  guestIconContainer: {
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.lg,
  },
  guestIconGradient: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestIcon: {
    fontSize: 48,
  },
  guestTitle: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  guestText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing['3xl'],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.base,
  },
  guestButton: {
    width: '100%',
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.lg,
  },
  guestButtonGradient: {
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  guestButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  guestLoginButton: {
    paddingVertical: theme.spacing.md,
  },
  guestLoginText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  
  // Profile Header
  profileHeader: {
    alignItems: 'center',
    paddingVertical: theme.spacing['3xl'],
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  profileAvatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing.lg,
  },
  profileAvatarGradient: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  profileAvatar: {
    fontSize: 40,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  editAvatarIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
    ...theme.shadows.md,
  },
  editAvatarText: {
    fontSize: 14,
  },
  profileName: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  profileEmail: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  profilePhone: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.tertiary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  profilePhoneIcon: {
    fontSize: 14,
    marginRight: theme.spacing.xs,
  },
  profilePhoneText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Stats
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  statValue: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Menu
  menuSection: {
    marginBottom: theme.spacing.lg,
  },
  menuSectionTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuItems: {
    backgroundColor: theme.colors.background.primary,
    marginHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  menuItemIconText: {
    fontSize: 20,
  },
  menuItemTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  menuItemArrow: {
    fontSize: 24,
    color: theme.colors.text.tertiary,
    fontWeight: '300',
  },
  
  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.error + '10',
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.error + '30',
  },
  logoutIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm,
  },
  logoutText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.error,
  },
  
  // App Version
  appVersion: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
    marginTop: theme.spacing.lg,
  },
});
