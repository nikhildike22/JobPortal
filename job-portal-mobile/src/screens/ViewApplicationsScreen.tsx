import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl, Modal, ScrollView } from 'react-native';
import { useRoute, useNavigation, useFocusEffect, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Application } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';

type RouteProps = RouteProp<RootStackParamList, 'ViewApplications'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Interviewer {
  _id: string;
  name: string;
  email: string;
}

const ViewApplicationsScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  const { user } = useAuth();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [assigning, setAssigning] = useState(false);

  const fetchApplications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await apiService.getJobApplications(jobId);
      setApplications(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (selectedApplication && applications.length > 0) {
      const updated = applications.find((a) => a._id === selectedApplication._id);
      if (updated) {
        setSelectedApplication(updated);
      }
    }
  }, [applications, selectedApplication]);

  const fetchInterviewers = useCallback(async () => {
    const userId = user?._id || (user as any)?.id;
    if (!userId) return;
    try {
      const data = await apiService.getInterviewersByEmployer(userId);
      setInterviewers(data);
    } catch (error) {
      console.error('Error fetching interviewers:', error);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchApplications();
      fetchInterviewers();
    }, [fetchApplications, fetchInterviewers])
  );

  useEffect(() => {
    if (selectedApplication && applications.length > 0) {
      const updated = applications.find((a) => a._id === selectedApplication._id);
      if (updated) {
        setSelectedApplication(updated);
      }
    }
  }, [applications, selectedApplication]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#059669';
      case 'rejected': return '#dc2626';
      default: return '#f59e0b';
    }
  };

  const handleUpdateStatus = (applicationId: string, status: 'accepted' | 'rejected') => {
    Alert.alert(
      'Update Status',
      `Are you sure you want to ${status} this application?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await apiService.updateApplicationStatus(applicationId, status);
              Alert.alert('Success', `Application ${status} successfully`);
              fetchApplications();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const openAssignModal = (application: Application) => {
    setSelectedApplication(application);
    setAssignModalVisible(true);
  };

  const openDetailModal = (application: Application) => {
    setSelectedApplication(application);
    setDetailModalVisible(true);
  };

  const handleAssignInterviewer = async (interviewerId: string) => {
    if (!selectedApplication) return;
    setAssigning(true);
    try {
      await apiService.assignInterviewer(selectedApplication._id, interviewerId);
      Alert.alert('Success', 'Interviewer assigned successfully');
      setAssignModalVisible(false);
      setDetailModalVisible(false);
      setTimeout(() => {
        fetchApplications();
      }, 300);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to assign interviewer');
    } finally {
      setAssigning(false);
    }
  };

  const getFilteredInterviewers = () => {
    if (!selectedApplication) return interviewers;
    const assignedId = (selectedApplication as any).interviewer?._id || (selectedApplication as any).interviewer;
    if (assignedId) {
      return interviewers.filter(i => i._id === assignedId);
    }
    return interviewers;
  };

  const getApplicantInfo = (application: Application) => {
    const applicant = application.applicant;
    if (typeof applicant === 'object' && applicant !== null) {
      return {
        name: applicant.name || 'Unknown',
        email: applicant.email || 'No email',
      };
    }
    return {
      name: 'Unknown Applicant',
      email: 'No email',
    };
  };

  const renderApplication = ({ item }: { item: Application }) => {
    const applicant = getApplicantInfo(item);
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.applicantIcon}>
            <Text style={styles.applicantIconText}>{applicant.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.applicantInfo}>
            <Text style={styles.applicantName}>{applicant.name}</Text>
            <Text style={styles.applicantEmail}>{applicant.email}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.detailButton}
            onPress={() => openDetailModal(item)}
          >
            <Ionicons name="eye-outline" size={16} color="#4f46e5" />
            <Text style={styles.detailButtonText}>Details</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>
            Applied on {new Date(item.appliedAt || item.appliedDate || '').toLocaleDateString()}
          </Text>
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading applications...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={applications}
        renderItem={renderApplication}
        keyExtractor={(item) => item._id}
        contentContainerStyle={applications.length === 0 ? styles.emptyListContent : styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchApplications(true)} colors={['#4f46e5']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No applications yet</Text>
            <Text style={styles.emptySubtext}>Waiting for job seekers to apply</Text>
          </View>
        }
      />

      <Modal
        visible={assignModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={styles.modalTitle}>Assign Interviewer</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <Text style={{ marginBottom: 12, color: '#6b7280' }}>
              Select an interviewer to review this application:
            </Text>

            <ScrollView style={{ maxHeight: 300 }}>
              {getFilteredInterviewers().map((interviewer) => (
                <TouchableOpacity 
                  key={interviewer._id}
                  style={styles.interviewerOption}
                  onPress={() => handleAssignInterviewer(interviewer._id)}
                  disabled={assigning}
                >
                  <View style={styles.interviewerIcon}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>{interviewer.name.charAt(0)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '600', color: '#111827' }}>{interviewer.name}</Text>
                    <Text style={{ fontSize: 12, color: '#6b7280' }}>{interviewer.email}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {interviewers.length === 0 && (
              <Text style={{ textAlign: 'center', color: '#6b7280', padding: 20 }}>
                No interviewers registered.{"\n"}Go to Profile → Manage Interviewers to register.
              </Text>
            )}

            {interviewers.length > 0 && getFilteredInterviewers().length === 0 && (
              <View style={{ textAlign: 'center', padding: 20 }}>
                <Ionicons name="checkmark-circle" size={40} color="#059669" />
                <Text style={{ textAlign: 'center', color: '#059669', marginTop: 8, fontWeight: '600' }}>
                  Interviewer assigned
                </Text>
                <Text style={{ textAlign: 'center', color: '#6b7280', marginTop: 4 }}>
                  Tap "Reassign" to change
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={detailModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.detailModalContent}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <Text style={styles.modalTitle}>Application Details</Text>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {selectedApplication && (
              <>
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Applicant Information</Text>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={20} color="#6b7280" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <Text style={styles.detailLabel}>Name</Text>
                      <Text style={styles.detailValue}>{getApplicantInfo(selectedApplication).name}</Text>
                    </View>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="mail-outline" size={20} color="#6b7280" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <Text style={styles.detailLabel}>Email</Text>
                      <Text style={styles.detailValue}>{getApplicantInfo(selectedApplication).email}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Application Status</Text>
                  <View style={[styles.statusBadgeLarge, { backgroundColor: getStatusColor(selectedApplication.status) + '20' }]}>
                    <Text style={[styles.statusTextLarge, { color: getStatusColor(selectedApplication.status) }]}>
                      {selectedApplication.status.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.detailDate}>
                    Applied on: {new Date(selectedApplication.appliedAt || selectedApplication.appliedDate || '').toLocaleDateString()}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Assigned Interviewer</Text>
                  {selectedApplication.interviewer ? (
                    <View style={styles.detailRow}>
                      <Ionicons name="person-outline" size={20} color="#059669" />
                      <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text style={styles.detailValue}>{(selectedApplication.interviewer as any)?.name || 'Assigned'}</Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={{ color: '#6b7280', fontStyle: 'italic' }}>No interviewer assigned yet</Text>
                  )}
                </View>

                {selectedApplication.resume && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Resume</Text>
                    <View style={styles.resumeContainer}>
                      <Ionicons name="document-text-outline" size={24} color="#4f46e5" />
                      <Text style={styles.resumeText}>Resume attached</Text>
                    </View>
                  </View>
                )}

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Assign/Change Interviewer</Text>
                  {interviewers.length === 0 ? (
                    <Text style={{ color: '#6b7280', fontStyle: 'italic', marginBottom: 12 }}>
                      No interviewers registered.{"\n"}Go to Profile → Manage Interviewers to register.
                    </Text>
                  ) : (
                    <>
                      <Text style={{ marginBottom: 12, color: '#6b7280' }}>
                        Select an interviewer:
                      </Text>
                      {interviewers.map((interviewer) => (
                        <TouchableOpacity 
                          key={interviewer._id}
                          style={[
                            styles.interviewerOption,
                            selectedApplication.interviewer === interviewer._id && styles.interviewerOptionSelected
                          ]}
                          onPress={() => handleAssignInterviewer(interviewer._id)}
                          disabled={assigning}
                        >
                          <View style={styles.interviewerIcon}>
                            <Text style={{ color: 'white', fontWeight: 'bold' }}>{interviewer.name.charAt(0)}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', color: '#111827' }}>{interviewer.name}</Text>
                            <Text style={{ fontSize: 12, color: '#6b7280' }}>{interviewer.email}</Text>
                          </View>
                          {selectedApplication.interviewer === interviewer._id && (
                            <Ionicons name="checkmark-circle" size={20} color="#059669" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </>
                  )}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#6b7280' },
  listContent: { padding: 12 },
  emptyListContent: { flexGrow: 1 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  applicantIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  applicantIconText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  applicantInfo: { flex: 1 },
  applicantName: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 2 },
  applicantEmail: { fontSize: 13, color: '#6b7280' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  resumeContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, padding: 8, backgroundColor: '#e0e7ff', borderRadius: 8 },
  resumeText: { fontSize: 14, color: '#4f46e5' },
  assignButton: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, padding: 10, backgroundColor: '#f3f4f6', borderRadius: 8 },
  assignButtonText: { fontSize: 14, fontWeight: '500' },
  cardFooter: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  dateText: { fontSize: 13, color: '#6b7280' },
  actionButtons: { flexDirection: 'row', gap: 12, marginTop: 12 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 8 },
  acceptButton: { backgroundColor: '#059669' },
  rejectButton: { backgroundColor: '#dc2626' },
  actionButtonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#6b7280', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 12, padding: 20, width: '85%', maxWidth: 400 },
  detailModalContent: { backgroundColor: 'white', borderRadius: 12, padding: 20, width: '90%', maxHeight: '80%', margin: 20 },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 8 },
  interviewerOption: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#f3f4f6', borderRadius: 8, marginBottom: 8 },
  interviewerOptionSelected: { borderWidth: 2, borderColor: '#4f46e5', backgroundColor: '#e0e7ff' },
  interviewerIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  detailButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10, backgroundColor: '#e0e7ff', borderRadius: 8 },
  detailButtonText: { fontSize: 14, fontWeight: '500', color: '#4f46e5' },
  assignedInterviewerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, padding: 8, backgroundColor: '#d1fae5', borderRadius: 6 },
  assignedInterviewerText: { fontSize: 13, color: '#059669', fontWeight: '500' },
  detailSection: { marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  detailSectionTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  detailLabel: { fontSize: 12, color: '#6b7280', marginBottom: 2 },
  detailValue: { fontSize: 16, color: '#111827' },
  detailDate: { fontSize: 14, color: '#6b7280', marginTop: 8 },
  statusBadgeLarge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' },
  statusTextLarge: { fontSize: 14, fontWeight: '600' },
});

export default ViewApplicationsScreen;
