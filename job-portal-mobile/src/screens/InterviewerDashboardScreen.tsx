import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const InterviewerDashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    setLogoutModalVisible(false);
    await logout();
    navigation.navigate('Login');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'I'}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Interviewer</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('InterviewerApplications')}>
          <Ionicons name="document-text-outline" size={24} color={Colors.primary} />
          <Text style={styles.menuText}>Assigned Applications</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.text.quaternary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={24} color={Colors.primary} />
          <Text style={styles.menuText}>Notifications</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.text.quaternary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="settings-outline" size={24} color={Colors.primary} />
          <Text style={styles.menuText}>Settings</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.text.quaternary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Help')}>
          <Ionicons name="help-circle-outline" size={24} color={Colors.primary} />
          <Text style={styles.menuText}>Help & Support</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.text.quaternary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color={Colors.status.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Modal
        visible={logoutModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>Are you sure you want to logout?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setLogoutModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalLogoutButton}
                onPress={confirmLogout}
              >
                <Text style={styles.modalLogoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { 
    backgroundColor: Colors.surface, 
    padding: Spacing.xxl, 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderBottomColor: Colors.border.medium,
    ...Shadow.sm,
  },
  avatar: { 
    width: 88, 
    height: 88, 
    borderRadius: 28, 
    backgroundColor: Colors.primary, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  avatarText: { color: Colors.text.inverse, fontSize: 36, fontWeight: FontWeight.bold },
  name: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text.primary, marginBottom: Spacing.xs, letterSpacing: -0.5 },
  email: { fontSize: FontSize.md, color: Colors.text.tertiary, marginBottom: Spacing.md, fontWeight: FontWeight.medium },
  badge: { 
    backgroundColor: Colors.primaryBg, 
    paddingHorizontal: Spacing.lg, 
    paddingVertical: Spacing.sm, 
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  badgeText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.bold },
  menuContainer: { 
    backgroundColor: Colors.surface, 
    marginTop: Spacing.md, 
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginHorizontal: Spacing.md,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: Spacing.lg, 
    borderBottomWidth: 1, 
    borderBottomColor: Colors.border.light 
  },
  menuText: { 
    flex: 1, 
    fontSize: FontSize.xl, 
    color: Colors.text.primary, 
    marginLeft: Spacing.md,
    fontWeight: FontWeight.medium,
    letterSpacing: -0.2,
  },
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: Spacing.sm, 
    backgroundColor: Colors.surface, 
    margin: Spacing.md, 
    padding: Spacing.lg, 
    borderRadius: BorderRadius.xl,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  logoutText: { fontSize: FontSize.xl, color: Colors.status.error, fontWeight: FontWeight.bold, letterSpacing: -0.2 },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    backgroundColor: Colors.surface, 
    borderRadius: BorderRadius.xxl, 
    padding: Spacing.xxl, 
    width: '85%', 
    maxWidth: 340,
    ...Shadow.xl,
  },
  modalTitle: { 
    fontSize: FontSize.xxxl, 
    fontWeight: FontWeight.bold, 
    color: Colors.text.primary, 
    marginBottom: Spacing.sm, 
    letterSpacing: -0.3 
  },
  modalText: { 
    fontSize: FontSize.lg, 
    color: Colors.text.tertiary, 
    marginBottom: Spacing.xxl,
    lineHeight: 22,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md },
  modalCancelButton: { 
    paddingVertical: Spacing.md, 
    paddingHorizontal: Spacing.xl, 
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
  },
  modalCancelText: { fontSize: FontSize.lg, color: Colors.text.tertiary, fontWeight: FontWeight.semibold },
  modalLogoutButton: { 
    paddingVertical: Spacing.md, 
    paddingHorizontal: Spacing.xl, 
    borderRadius: BorderRadius.lg, 
    backgroundColor: Colors.status.error,
    ...Shadow.sm,
  },
  modalLogoutText: { fontSize: FontSize.lg, color: Colors.text.inverse, fontWeight: FontWeight.bold },
});

export default InterviewerDashboardScreen;
