import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { apiService } from '../services/api';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Interviewer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, isAuthenticated, logout, isInterviewer, isEmployer } = useAuth();
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  
  // Interviewer management - show inline instead of modal
  const [showInterviewerSection, setShowInterviewerSection] = useState(false);
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [loadingInterviewers, setLoadingInterviewers] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [newInterviewer, setNewInterviewer] = useState({ name: '', email: '', password: '', phone: '' });

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    setLogoutModalVisible(false);
    await logout();
    navigation.navigate('Login');
  };

  // Interviewer management functions
  const fetchInterviewers = async () => {
    const userId = user?._id || (user as any)?.id;
    console.log('User object:', user);
    console.log('User ID:', userId);
    if (!userId) {
      console.log('No user ID available for fetching interviewers');
      return;
    }
    console.log('Fetching interviewers for employer:', userId);
    setLoadingInterviewers(true);
    try {
      const data = await apiService.getInterviewersByEmployer(userId);
      console.log('Interviewers fetched, count:', data?.length || 0);
      console.log('Interviewers data:', JSON.stringify(data));
      setInterviewers(data || []);
    } catch (error) {
      console.error('Error fetching interviewers:', error);
    } finally {
      setLoadingInterviewers(false);
    }
  };

  // fetchInterviewers is now called directly in the menu item press
  const handleRegisterInterviewer = async () => {
    const userId = user?._id || (user as any)?.id;
    if (!newInterviewer.name || !newInterviewer.email || !newInterviewer.password) {
      return;
    }
    if (!userId) {
      console.error('No user ID available for registering interviewer');
      return;
    }
    setRegistering(true);
    try {
      console.log('Registering interviewer with data:', {
        name: newInterviewer.name,
        email: newInterviewer.email,
        phone: newInterviewer.phone,
        registeredBy: userId
      });
      await apiService.interviewerRegister({
        name: newInterviewer.name,
        email: newInterviewer.email,
        password: newInterviewer.password,
        phone: newInterviewer.phone,
        expertise: [],
        experience: 0,
        registeredBy: userId
      });
      setNewInterviewer({ name: '', email: '', password: '', phone: '' });
      fetchInterviewers();
    } catch (error: any) {
      console.error('Error registering interviewer:', error);
    } finally {
      setRegistering(false);
    }
  };

  const handleDeleteInterviewer = async (interviewerId: string) => {
    try {
      await apiService.deleteInterviewer(interviewerId);
      fetchInterviewers();
    } catch (error) {
      console.error('Error deleting interviewer:', error);
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.guestContainer}>
          <Ionicons name="person-circle-outline" size={80} color="#d1d5db" />
          <Text style={styles.guestTitle}>Welcome Guest</Text>
          <Text style={styles.guestText}>Sign in to access your profile</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.registerButton} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerButtonText}>Create Account</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (isInterviewer) {
    return (
      <View style={styles.container}>
        <ScrollView>
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'I'}</Text>
            </View>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={[styles.badge, { backgroundColor: '#059669' }]}>
              <Text style={[styles.badgeText, { color: 'white' }]}>Interviewer</Text>
            </View>
          </View>

          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('InterviewerApplications')}>
              <Ionicons name="document-text-outline" size={24} color="#059669" />
              <Text style={styles.menuText}>Assigned Applications</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Notifications')}>
              <Ionicons name="notifications-outline" size={24} color="#059669" />
              <Text style={styles.menuText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
              <Ionicons name="settings-outline" size={24} color="#059669" />
              <Text style={styles.menuText}>Settings</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Help')}>
              <Ionicons name="help-circle-outline" size={24} color="#059669" />
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#dc2626" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>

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
      </View>
    );
  }

  if (isEmployer) {
    return (
      <View style={styles.container}>
        <ScrollView>
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'E'}</Text>
            </View>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Employer</Text>
            </View>
          </View>

          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('MyPostedJobs')}>
              <Ionicons name="briefcase-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>My Posted Jobs</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PostJob')}>
              <Ionicons name="add-circle-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>Post a Job</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => {
              if (showInterviewerSection) {
                setShowInterviewerSection(false);
              } else {
                setShowInterviewerSection(true);
                fetchInterviewers();
              }
            }}>
              <Ionicons name="people-circle-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>{showInterviewerSection ? 'Hide Interviewers' : 'Manage Interviewers'}</Text>
              <Ionicons name={showInterviewerSection ? 'chevron-up' : 'chevron-forward'} size={20} color="#9ca3af" />
            </TouchableOpacity>

            {showInterviewerSection && (
              <View style={{ padding: 16, backgroundColor: '#f3f4f6', marginHorizontal: 16, borderRadius: 12, marginBottom: 16 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 12 }}>Register New Interviewer</Text>
                
                <TextInput
                  style={styles.input}
                  placeholder="Name *"
                  value={newInterviewer.name}
                  onChangeText={(text) => setNewInterviewer({ ...newInterviewer, name: text })}
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email *"
                  value={newInterviewer.email}
                  onChangeText={(text) => setNewInterviewer({ ...newInterviewer, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password *"
                  value={newInterviewer.password}
                  onChangeText={(text) => setNewInterviewer({ ...newInterviewer, password: text })}
                  secureTextEntry
                  placeholderTextColor="#9ca3af"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Phone"
                  value={newInterviewer.phone}
                  onChangeText={(text) => setNewInterviewer({ ...newInterviewer, phone: text })}
                  keyboardType="phone-pad"
                  placeholderTextColor="#9ca3af"
                />
                <TouchableOpacity 
                  style={[styles.button, registering && styles.buttonDisabled]}
                  onPress={handleRegisterInterviewer}
                  disabled={registering || !newInterviewer.name || !newInterviewer.email || !newInterviewer.password}
                >
                  <Text style={styles.buttonText}>{registering ? 'Registering...' : 'Register Interviewer'}</Text>
                </TouchableOpacity>

                <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 }}>Registered Interviewers ({interviewers.length})</Text>
                
                {loadingInterviewers ? (
                  <ActivityIndicator color="#4f46e5" />
                ) : interviewers.length === 0 ? (
                  <Text style={{ color: '#6b7280', textAlign: 'center', padding: 16 }}>No interviewers registered yet</Text>
                ) : (
                  <ScrollView style={{ maxHeight: 200 }}>
                    {interviewers.map((interviewer) => (
                      <View key={interviewer._id} style={styles.interviewerItem}>
                        <View>
                          <Text style={{ fontWeight: '600', color: '#111827' }}>{interviewer.name}</Text>
                          <Text style={{ fontSize: 12, color: '#6b7280' }}>{interviewer.email}</Text>
                          <Text style={{ fontSize: 11, color: '#9ca3af' }}>{interviewer.phone || 'No phone'}</Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteInterviewer(interviewer._id)}>
                          <Ionicons name="trash-outline" size={20} color="#dc2626" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}
              </View>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Notifications')}>
              <Ionicons name="notifications-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
              <Ionicons name="settings-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>Settings</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Help')}>
              <Ionicons name="help-circle-outline" size={24} color="#4f46e5" />
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#dc2626" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>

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
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Job Seeker</Text>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('AppliedJobs')}>
            <Ionicons name="briefcase-outline" size={24} color="#4f46e5" />
            <Text style={styles.menuText}>Applied Jobs</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditProfile')}>
            <Ionicons name="person-outline" size={24} color="#4f46e5" />
            <Text style={styles.menuText}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={24} color="#4f46e5" />
            <Text style={styles.menuText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
            <Ionicons name="settings-outline" size={24} color="#4f46e5" />
            <Text style={styles.menuText}>Settings</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Help')}>
            <Ionicons name="help-circle-outline" size={24} color="#4f46e5" />
            <Text style={styles.menuText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#dc2626" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>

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
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  guestContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  guestTitle: { fontSize: 26, fontWeight: '800', color: '#1e293b', marginTop: 20, marginBottom: 10, letterSpacing: -0.5 },
  guestText: { fontSize: 16, color: '#64748b', marginBottom: 28, textAlign: 'center' },
  loginButton: { 
    backgroundColor: '#4f46e5', 
    paddingVertical: 16, 
    paddingHorizontal: 56, 
    borderRadius: 14, 
    marginBottom: 14, 
    width: '85%', 
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonText: { color: 'white', fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  registerButton: { 
    backgroundColor: '#ffffff', 
    paddingVertical: 16, 
    paddingHorizontal: 56, 
    borderRadius: 14, 
    borderWidth: 2, 
    borderColor: '#4f46e5', 
    width: '85%', 
    alignItems: 'center' 
  },
  registerButtonText: { color: '#4f46e5', fontSize: 17, fontWeight: '700' },
  header: { 
    backgroundColor: '#ffffff', 
    padding: 28, 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: { 
    width: 88, 
    height: 88, 
    borderRadius: 28, 
    backgroundColor: '#4f46e5', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 16,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarText: { color: 'white', fontSize: 36, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: '800', color: '#1e293b', marginBottom: 6, letterSpacing: -0.5 },
  email: { fontSize: 15, color: '#64748b', marginBottom: 16, fontWeight: '500' },
  badge: { 
    backgroundColor: '#eef2ff', 
    paddingHorizontal: 18, 
    paddingVertical: 8, 
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  badgeText: { fontSize: 14, color: '#4f46e5', fontWeight: '700' },
  menuContainer: { 
    backgroundColor: '#ffffff', 
    marginTop: 16, 
    paddingHorizontal: 20,
    borderRadius: 20,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 18, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f1f5f9' 
  },
  menuText: { 
    flex: 1, 
    fontSize: 16, 
    color: '#1e293b', 
    marginLeft: 14,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    backgroundColor: '#ffffff', 
    margin: 16, 
    padding: 18, 
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  logoutText: { 
    fontSize: 16, 
    color: '#dc2626', 
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center',
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0, 
    zIndex: 999 
  },
  modalContent: { 
    backgroundColor: '#ffffff', 
    borderRadius: 24, 
    padding: 28, 
    width: '85%', 
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  modalTitle: { 
    fontSize: 22, 
    fontWeight: '700', 
    color: '#1e293b', 
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  modalText: { 
    fontSize: 15, 
    color: '#64748b', 
    marginBottom: 26,
    lineHeight: 22,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 14 },
  modalCancelButton: { 
    paddingVertical: 14, 
    paddingHorizontal: 22, 
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  modalCancelText: { 
    fontSize: 15, 
    color: '#64748b', 
    fontWeight: '600' 
  },
  modalLogoutButton: { 
    paddingVertical: 14, 
    paddingHorizontal: 22, 
    borderRadius: 12, 
    backgroundColor: '#dc2626',
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  modalLogoutText: { 
    fontSize: 15, 
    color: '#ffffff', 
    fontWeight: '700' 
  },
  input: { 
    backgroundColor: '#f8fafc', 
    borderRadius: 12, 
    padding: 16, 
    fontSize: 15, 
    color: '#1e293b', 
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  button: { 
    backgroundColor: '#4f46e5', 
    paddingVertical: 16, 
    borderRadius: 12, 
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: 'white', fontWeight: '700', fontSize: 16, letterSpacing: 0.3 },
  interviewerItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    backgroundColor: '#f8fafc', 
    borderRadius: 12, 
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
});

export default ProfileScreen;
