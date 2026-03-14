import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl, Modal, ScrollView, Linking } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Application } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const InterviewerApplicationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchApplications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await apiService.getAllAssignedApplications();
      setApplications(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load assigned applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      fetchApplications();
    }
  }, [isFocused, fetchApplications]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#059669';
      case 'rejected': return '#dc2626';
      default: return '#f59e0b';
    }
  };

  const handleMakeDecision = (applicationId: string, decision: 'accepted' | 'rejected') => {
    Alert.alert(
      'Make Decision',
      `Are you sure you want to ${decision === 'accepted' ? 'select' : 'reject'} this candidate?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setProcessingId(applicationId);
              await apiService.makeDecision(applicationId, decision);
              Alert.alert('Success', decision === 'accepted' ? 'Candidate selected!' : 'Candidate rejected');
              fetchApplications();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to make decision');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const getJobInfo = (application: Application) => {
    const job = application.job;
    if (typeof job === 'object' && job !== null) {
      return {
        title: job.title || 'Unknown Job',
        company: typeof job.company === 'object' ? (job.company as any)?.companyCName || 'Company' : job.company || 'Company',
      };
    }
    return {
      title: 'Unknown Job',
      company: 'Company',
    };
  };

  const getApplicantInfo = (application: Application) => {
    const applicant = application.applicant;
    if (typeof applicant === 'object' && applicant !== null) {
      return {
        name: applicant.name || 'Unknown',
        email: applicant.email || 'No email',
        phone: applicant.phone || application.phoneNumber || 'Not provided',
        skills: applicant.skills || [],
        experience: applicant.experience || 'Not provided',
        location: applicant.location || 'Not provided',
        resumeUrl: applicant.resumeUrl || application.resumeUrl || null,
      };
    }
    return {
      name: 'Unknown Applicant',
      email: 'No email',
      phone: application.phoneNumber || 'Not provided',
      skills: [],
      experience: 'Not provided',
      location: 'Not provided',
      resumeUrl: application.resumeUrl || null,
    };
  };

  const handleViewDetails = (application: Application) => {
    setSelectedApplication(application);
    setDetailsModalVisible(true);
  };

  const renderApplication = ({ item }: { item: Application }) => {
    const job = getJobInfo(item);
    const applicant = getApplicantInfo(item);
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons name="briefcase-outline" size={20} color="#4f46e5" />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <Text style={styles.companyName}>{job.company}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.applicantSection}>
          <Text style={styles.sectionTitle}>Applicant</Text>
          <View style={styles.applicantRow}>
            <View style={styles.applicantIcon}>
              <Text style={styles.applicantIconText}>{applicant.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.applicantInfo}>
              <Text style={styles.applicantName}>{applicant.name}</Text>
              <Text style={styles.applicantEmail}>{applicant.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>
            Assigned on {new Date(item.appliedAt || item.appliedDate || '').toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.viewDetailsRow}>
          <TouchableOpacity 
            style={styles.viewDetailsButton}
            onPress={() => handleViewDetails(item)}
          >
            <Ionicons name="eye-outline" size={16} color="#4f46e5" />
            <Text style={styles.viewDetailsText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={styles.loadingText}>Loading assigned applications...</Text>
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchApplications(true)} colors={['#059669']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No assigned applications</Text>
            <Text style={styles.emptySubtext}>Employers will assign applications to you</Text>
          </View>
        }
      />

      <Modal
        visible={detailsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Applicant Details</Text>
                <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                  <Ionicons name="close-circle" size={28} color="#6b7280" />
                </TouchableOpacity>
              </View>

              {selectedApplication && (() => {
                const applicant = getApplicantInfo(selectedApplication);
                const job = getJobInfo(selectedApplication);
                return (
                  <>
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Job Applied For</Text>
                      <Text style={styles.modalText}>{job.title}</Text>
                      <Text style={styles.modalSubtext}>{job.company}</Text>
                    </View>

                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Personal Information</Text>
                      <Text style={styles.modalLabel}>Name: <Text style={styles.modalValue}>{applicant.name}</Text></Text>
                      <Text style={styles.modalLabel}>Email: <Text style={styles.modalValue}>{applicant.email}</Text></Text>
                      <Text style={styles.modalLabel}>Phone: <Text style={styles.modalValue}>{applicant.phone}</Text></Text>
                      <Text style={styles.modalLabel}>Location: <Text style={styles.modalValue}>{applicant.location}</Text></Text>
                    </View>

                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Experience</Text>
                      <Text style={styles.modalText}>{applicant.experience}</Text>
                    </View>

                    {applicant.skills.length > 0 && (
                      <View style={styles.modalSection}>
                        <Text style={styles.modalSectionTitle}>Skills</Text>
                        <View style={styles.skillsContainer}>
                          {applicant.skills.map((skill, index) => (
                            <View key={index} style={styles.skillBadge}>
                              <Text style={styles.skillText}>{skill}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                    {applicant.resumeUrl && (
                      <TouchableOpacity 
                        style={styles.resumeButton}
                        onPress={() => Linking.openURL(applicant.resumeUrl!)}
                      >
                        <Ionicons name="document-attach-outline" size={20} color="white" />
                        <Text style={styles.resumeButtonText}>View Resume</Text>
                      </TouchableOpacity>
                    )}

                    {selectedApplication.status !== 'accepted' && selectedApplication.status !== 'rejected' && (
                      <View style={styles.modalActions}>
                        <TouchableOpacity 
                          style={[styles.modalActionButton, styles.modalAcceptButton, { flex: 1 }]}
                          onPress={() => {
                            setDetailsModalVisible(false);
                            handleMakeDecision(selectedApplication._id, 'accepted');
                          }}
                        >
                          <Ionicons name="checkmark-circle-outline" size={18} color="white" />
                          <Text style={styles.modalActionText}>Select Candidate</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={[styles.modalActionButton, styles.modalRejectButton, { flex: 1 }]}
                          onPress={() => {
                            setDetailsModalVisible(false);
                            handleMakeDecision(selectedApplication._id, 'rejected');
                          }}
                        >
                          <Ionicons name="close-circle-outline" size={18} color="white" />
                          <Text style={styles.modalActionText}>Reject Candidate</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </>
                );
              })()}
            </ScrollView>
          </View>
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
  iconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 2 },
  companyName: { fontSize: 13, color: '#6b7280' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 12 },
  applicantSection: {},
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 8 },
  applicantRow: { flexDirection: 'row', alignItems: 'center' },
  applicantIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#059669', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  applicantIconText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  applicantInfo: { flex: 1 },
  applicantName: { fontSize: 15, fontWeight: '500', color: '#111827' },
  applicantEmail: { fontSize: 13, color: '#6b7280' },
  cardFooter: { marginTop: 12 },
  dateText: { fontSize: 12, color: '#9ca3af' },
  actionButtons: { flexDirection: 'row', gap: 12, marginTop: 12 },
  topActionButtons: { flexDirection: 'row', gap: 12, marginTop: 12 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 8 },
  actionButtonDisabled: { opacity: 0.6 },
  acceptButton: { backgroundColor: '#059669' },
  rejectButton: { backgroundColor: '#dc2626' },
  actionButtonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#6b7280', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  viewDetailsRow: { marginTop: 8 },
  viewDetailsButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  viewDetailsText: { color: '#4f46e5', fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  modalSection: { marginBottom: 20 },
  modalSectionTitle: { fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 8, textTransform: 'uppercase' },
  modalText: { fontSize: 16, color: '#111827', marginBottom: 4 },
  modalSubtext: { fontSize: 14, color: '#6b7280' },
  modalLabel: { fontSize: 14, color: '#6b7280', marginBottom: 4 },
  modalValue: { color: '#111827', fontWeight: '500' },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillBadge: { backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  skillText: { color: '#4f46e5', fontSize: 13, fontWeight: '500' },
  resumeButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#4f46e5', paddingVertical: 12, borderRadius: 8, marginBottom: 20 },
  resumeButtonText: { color: 'white', fontWeight: '600', fontSize: 15 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalActionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 8 },
  modalAcceptButton: { backgroundColor: '#059669' },
  modalRejectButton: { backgroundColor: '#dc2626' },
  modalActionText: { color: 'white', fontWeight: '600', fontSize: 15 },
});

export default InterviewerApplicationsScreen;
