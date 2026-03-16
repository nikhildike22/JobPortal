import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl, Modal, ScrollView, Linking } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Application } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const InterviewerApplicationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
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

  useFocusEffect(
    useCallback(() => {
      fetchApplications();
    }, [fetchApplications])
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return Colors.status.success;
      case 'rejected': return Colors.status.error;
      default: return Colors.status.warning;
    }
  };

  const handleMakeDecisionDirect = async (applicationId: string, decision: 'accepted' | 'rejected') => {
    console.log('=== Direct API Call ===');
    console.log('Application ID:', applicationId);
    console.log('Decision:', decision);
    
    setProcessingId(applicationId);
    
    try {
      const response = await apiService.makeDecision(applicationId, decision);
      console.log('API Response:', response);
      Alert.alert('Success', decision === 'accepted' ? 'Candidate selected!' : 'Candidate rejected');
      fetchApplications();
    } catch (error: any) {
      console.log('API Error:', error.message);
      Alert.alert('Error', error.response?.data?.message || error.message || 'Failed');
    } finally {
      setProcessingId(null);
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
            console.log('===== CONFIRM CLICKED =====');
            console.log('Application ID:', applicationId);
            console.log('Decision:', decision);
            
            setProcessingId(applicationId);
            setDetailsModalVisible(false);
            
            console.log('Calling API...');
            
            try {
              const response = await apiService.makeDecision(applicationId, decision);
              console.log('API Response success:', response);
              
              setTimeout(() => {
                Alert.alert('Success', decision === 'accepted' ? 'Candidate selected!' : 'Candidate rejected');
              }, 500);
              
              setTimeout(() => {
                fetchApplications();
              }, 1000);
            } catch (error: any) {
              console.log('API Error caught:', error.message);
              console.log('API Error response:', error.response?.data);
              Alert.alert('Error', error.response?.data?.message || error.message || 'Failed to make decision');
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
            <Ionicons name="briefcase-outline" size={20} color={Colors.primary} />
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
            <Ionicons name="eye-outline" size={16} color={Colors.primary} />
            <Text style={styles.viewDetailsText}>View Details</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.viewDetailsRow, { marginTop: 10 }]}>
          {item.status !== 'accepted' && item.status !== 'rejected' && (
            <View style={{ flexDirection: 'row', gap: 10, flex: 1 }}>
              <TouchableOpacity 
                style={[styles.viewDetailsButton, { backgroundColor: '#22c55e', flex: 1 }]}
                onPress={() => handleMakeDecisionDirect(item._id, 'accepted')}
              >
                <Ionicons name="checkmark" size={16} color="#fff" />
                <Text style={[styles.viewDetailsText, { color: '#fff' }]}>Select</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.viewDetailsButton, { backgroundColor: '#ef4444', flex: 1 }]}
                onPress={() => handleMakeDecisionDirect(item._id, 'rejected')}
              >
                <Ionicons name="close" size={16} color="#fff" />
                <Text style={[styles.viewDetailsText, { color: '#fff' }]}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}
          {item.status === 'accepted' && (
            <View style={[styles.viewDetailsButton, { backgroundColor: '#22c55e', flex: 1 }]}>
              <Ionicons name="checkmark-circle" size={16} color="#fff" />
              <Text style={[styles.viewDetailsText, { color: '#fff' }]}>Selected</Text>
            </View>
          )}
          {item.status === 'rejected' && (
            <View style={[styles.viewDetailsButton, { backgroundColor: '#ef4444', flex: 1 }]}>
              <Ionicons name="close-circle" size={16} color="#fff" />
              <Text style={[styles.viewDetailsText, { color: '#fff' }]}>Rejected</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchApplications(true)} colors={[Colors.primary]} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color={Colors.border.dark} />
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
                  <Ionicons name="close-circle" size={28} color={Colors.text.tertiary} />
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
                        <Ionicons name="document-attach-outline" size={20} color="#fff" />
                        <Text style={styles.resumeButtonText}>View Resume</Text>
                      </TouchableOpacity>
                    )}

                    {selectedApplication.status !== 'accepted' && selectedApplication.status !== 'rejected' ? (
                      <View style={styles.modalActions}>
                        <TouchableOpacity 
                          style={[styles.modalActionButton, styles.modalAcceptButton, { flex: 1 }]}
                          onPress={() => handleMakeDecision(selectedApplication._id, 'accepted')}
                        >
                          <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                          <Text style={styles.modalActionText}>Select Candidate</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={[styles.modalActionButton, styles.modalRejectButton, { flex: 1 }]}
                          onPress={() => handleMakeDecision(selectedApplication._id, 'rejected')}
                        >
                          <Ionicons name="close-circle-outline" size={18} color="#fff" />
                          <Text style={styles.modalActionText}>Reject Candidate</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={[styles.modalActions, { backgroundColor: selectedApplication.status === 'accepted' ? '#ecfdf5' : '#fef2f2', borderRadius: 12, padding: 16 }]}>
                        <Ionicons 
                          name={selectedApplication.status === 'accepted' ? 'checkmark-circle' : 'close-circle'} 
                          size={24} 
                          color={selectedApplication.status === 'accepted' ? '#059669' : '#dc2626'} 
                        />
                        <Text style={[styles.modalActionText, { color: selectedApplication.status === 'accepted' ? '#059669' : '#dc2626' }]}>
                          {selectedApplication.status === 'accepted' ? 'Candidate Selected' : 'Candidate Rejected'}
                        </Text>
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
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: Spacing.md, color: Colors.text.tertiary, fontSize: FontSize.lg },
  listContent: { padding: Spacing.lg, paddingTop: Spacing.sm },
  emptyListContent: { flexGrow: 1 },
  card: { 
    backgroundColor: Colors.surface, 
    borderRadius: BorderRadius.xl, 
    padding: Spacing.lg, 
    marginBottom: Spacing.md, 
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { 
    width: 48, 
    height: 48, 
    borderRadius: BorderRadius.lg, 
    backgroundColor: Colors.primaryBg, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  headerInfo: { flex: 1 },
  jobTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.text.primary, marginBottom: Spacing.xs, letterSpacing: -0.2 },
  companyName: { fontSize: FontSize.sm, color: Colors.text.tertiary },
  statusBadge: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.md },
  statusText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  divider: { height: 1, backgroundColor: Colors.border.light, marginVertical: Spacing.md },
  applicantSection: {},
  sectionTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.tertiary, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  applicantRow: { flexDirection: 'row', alignItems: 'center' },
  applicantIcon: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: Colors.primary, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: Spacing.sm 
  },
  applicantIconText: { color: Colors.text.inverse, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  applicantInfo: { flex: 1 },
  applicantName: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  applicantEmail: { fontSize: FontSize.sm, color: Colors.text.tertiary },
  cardFooter: { marginTop: Spacing.md },
  dateText: { fontSize: FontSize.xs, color: Colors.text.quaternary },
  viewDetailsRow: { marginTop: Spacing.sm },
  viewDetailsButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: Spacing.xs, 
    paddingVertical: Spacing.sm 
  },
  viewDetailsText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: FontSize.xxl, color: Colors.text.tertiary, marginTop: Spacing.lg, fontWeight: FontWeight.semibold, letterSpacing: -0.3 },
  emptySubtext: { fontSize: FontSize.md, color: Colors.text.quaternary, marginTop: Spacing.xs },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { 
    backgroundColor: Colors.surface, 
    borderTopLeftRadius: BorderRadius.xxlg, 
    borderTopRightRadius: BorderRadius.xxlg, 
    padding: Spacing.xl, 
    maxHeight: '85%',
    ...Shadow.xl,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  modalTitle: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text.primary, letterSpacing: -0.3 },
  modalSection: { marginBottom: Spacing.xl },
  modalSectionTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.tertiary, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  modalText: { fontSize: FontSize.xl, color: Colors.text.primary, marginBottom: Spacing.xs },
  modalSubtext: { fontSize: FontSize.md, color: Colors.text.tertiary },
  modalLabel: { fontSize: FontSize.md, color: Colors.text.tertiary, marginBottom: Spacing.xs },
  modalValue: { color: Colors.text.primary, fontWeight: FontWeight.semibold },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  skillBadge: { 
    backgroundColor: Colors.primaryBg, 
    paddingHorizontal: Spacing.md, 
    paddingVertical: Spacing.xs, 
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  skillText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  resumeButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: Spacing.sm, 
    backgroundColor: Colors.primary, 
    paddingVertical: Spacing.md, 
    borderRadius: BorderRadius.lg, 
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },
  resumeButtonText: { color: Colors.text.inverse, fontWeight: FontWeight.semibold, fontSize: FontSize.lg },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  modalActionButton: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: Spacing.xs, 
    paddingVertical: Spacing.md, 
    borderRadius: BorderRadius.lg 
  },
  modalAcceptButton: { backgroundColor: Colors.status.success, ...Shadow.sm },
  modalRejectButton: { backgroundColor: Colors.status.error, ...Shadow.sm },
  modalActionText: { color: Colors.text.inverse, fontWeight: FontWeight.semibold, fontSize: FontSize.lg },
});

export default InterviewerApplicationsScreen;
