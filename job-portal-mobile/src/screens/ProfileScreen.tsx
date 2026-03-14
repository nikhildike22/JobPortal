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
  container: { flex: 1, backgroundColor: '#f9fafb' },
  guestContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  guestTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginTop: 16, marginBottom: 8 },
  guestText: { fontSize: 16, color: '#6b7280', marginBottom: 24 },
  loginButton: { backgroundColor: '#4f46e5', paddingVertical: 14, paddingHorizontal: 48, borderRadius: 12, marginBottom: 12, width: '80%', alignItems: 'center' },
  loginButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  registerButton: { backgroundColor: 'white', paddingVertical: 14, paddingHorizontal: 48, borderRadius: 12, borderWidth: 2, borderColor: '#4f46e5', width: '80%', alignItems: 'center' },
  registerButtonText: { color: '#4f46e5', fontSize: 16, fontWeight: '600' },
  header: { backgroundColor: 'white', padding: 24, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: 'white', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  email: { fontSize: 14, color: '#6b7280', marginBottom: 12 },
  badge: { backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 14, color: '#4f46e5', fontWeight: '500' },
  menuContainer: { backgroundColor: 'white', marginTop: 8, paddingHorizontal: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  menuText: { flex: 1, fontSize: 16, color: '#111827', marginLeft: 12 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'white', margin: 16, padding: 16, borderRadius: 12 },
  logoutText: { fontSize: 16, color: '#dc2626', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
  modalContent: { backgroundColor: 'white', borderRadius: 12, padding: 24, width: '85%', maxWidth: 400 },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 8 },
  modalText: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancelButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  modalCancelText: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  modalLogoutButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#dc2626' },
  modalLogoutText: { fontSize: 14, color: 'white', fontWeight: '600' },
  input: { backgroundColor: '#f3f4f6', borderRadius: 8, padding: 12, fontSize: 14, color: '#111827', marginBottom: 8 },
  button: { backgroundColor: '#4f46e5', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: 'white', fontWeight: '600' },
  interviewerItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#f3f4f6', borderRadius: 8, marginBottom: 8 },
});

export default ProfileScreen;
