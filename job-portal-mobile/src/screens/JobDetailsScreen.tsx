import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
  Share,
  Modal,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Job, CompanyInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

type JobDetailsRouteProp = RouteProp<RootStackParamList, 'JobDetails'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const JobDetailsScreen: React.FC = () => {
  const route = useRoute<JobDetailsRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  console.log('JobDetailsScreen - jobId:', jobId);
  console.log('JobDetailsScreen - route.params:', route.params);
  const { isAuthenticated, user, isInterviewer, isEmployer, token } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const fetchJobDetails = useCallback(async () => {
    console.log('JobDetailsScreen - Fetching job with ID:', jobId);
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getJobById(jobId);
      console.log('JobDetailsScreen - Job data received:', data ? 'yes' : 'no');
      console.log('JobDetailsScreen - isApplied:', data?.isApplied);
      console.log('JobDetailsScreen - applicationStatus:', data?.applicationStatus);
      setJob(data);
      setHasApplied(!!data?.isApplied);
    } catch (err: any) {
      console.error('JobDetailsScreen - Error:', err);
      setError(err.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useFocusEffect(
    useCallback(() => {
      const timeoutId = setTimeout(() => {
        fetchJobDetails();
      }, 300);
      return () => clearTimeout(timeoutId);
    }, [fetchJobDetails])
  );

  const handleApply = useCallback(() => {
    if (!token) {
      setApplyModalVisible(true);
      return;
    }

    if (isInterviewer) {
      return;
    }

    setApplyModalVisible(true);
  }, [token, isInterviewer]);

  const confirmApply = async () => {
    setApplyModalVisible(false);
    setApplying(true);
    try {
      await apiService.applyForJob(jobId);
      setHasApplied(true);
      setSuccessModalVisible(true);
      fetchJobDetails();
    } catch (err: any) {
      console.error('Apply error:', err);
    } finally {
      setApplying(false);
    }
  };

  const handleDeleteJob = useCallback(() => {
    Alert.alert(
      'Delete Job',
      'Are you sure you want to delete this job? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteJob(jobId);
              Alert.alert('Success', 'Job deleted successfully');
              navigation.goBack();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete job');
            }
          },
        },
      ]
    );
  }, [jobId, navigation]);

  const handleShare = useCallback(async () => {
    if (!job) return;
    try {
      await Share.share({
        message: `Check out this job: ${job.title} at ${getCompanyName()} - ${job.location}`,
        title: job.title,
      });
    } catch (err) {
      console.error('Share error:', err);
    }
  }, [job]);

  const handleOpenWebsite = useCallback(() => {
    if (!job) return;
    const company = getCompanyInfo();
    if (company?.website) {
      Linking.openURL(company.website).catch(() => {
        Alert.alert('Error', 'Could not open website');
      });
    } else {
      Alert.alert('No Website', 'Company website not available');
    }
  }, [job]);

  const getCompanyInfo = useCallback((): CompanyInfo | null => {
    if (!job) return null;
    if (typeof job.company === 'object') {
      return job.company;
    }
    return null;
  }, [job]);

  const getCompanyName = useCallback((): string => {
    if (!job) return 'Company';
    if (typeof job.company === 'object') {
      return job.company?.companyCName || 'Company';
    }
    return job.company || 'Company';
  }, [job]);

  const isOwner = useMemo(() => {
    if (!job || !user) return false;
    const company = getCompanyInfo();
    return company?._id === user._id || (company as any)?.id === user._id;
  }, [job, user]);

  const canApply = useMemo(() => {
    if (!token || isInterviewer || isEmployer) return false;
    if (job?.isApplied || hasApplied) return false;
    return true;
  }, [token, isInterviewer, isEmployer, job, hasApplied]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Loading job details...</Text>
      </View>
    );
  }

  if (error || !job) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#dc2626" />
        <Text style={styles.errorText}>{error || 'Job not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchJobDetails}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const company = getCompanyInfo();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.companyIcon}>
            <Text style={styles.companyIconText}>{getCompanyName().charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.company}>{getCompanyName()}</Text>

          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Ionicons name="location" size={16} color="#6b7280" />
              <Text style={styles.metaText}>{job.location || 'Not specified'}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time" size={16} color="#6b7280" />
              <Text style={styles.metaText}>{job.jobType || 'Full-time'}</Text>
            </View>
            {job.experienceLevel && (
              <View style={styles.metaItem}>
                <Ionicons name="trending-up" size={16} color="#6b7280" />
                <Text style={styles.metaText}>{job.experienceLevel}</Text>
              </View>
            )}
          </View>

          {job.salary && (
            <View style={styles.salaryContainer}>
              <Ionicons name="cash-outline" size={20} color="#059669" />
              <Text style={styles.salaryText}>{job.salary}</Text>
            </View>
          )}

          {(job.isApplied || hasApplied) && (
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(job.applicationStatus) + '20' }]}>
              <Ionicons name="checkmark-circle" size={16} color={getStatusColor(job.applicationStatus)} />
              <Text style={[styles.statusText, { color: getStatusColor(job.applicationStatus) }]}>
                {getStatusText(job.applicationStatus)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.sectionText}>{job.description}</Text>
          </View>

          {job.requirements && job.requirements.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Requirements</Text>
              {job.requirements.map((req, index) => (
                <View key={index} style={styles.bulletItem}>
                  <Ionicons name="checkmark" size={16} color="#4f46e5" />
                  <Text style={styles.bulletText}>{req}</Text>
                </View>
              ))}
            </View>
          )}

          {job.skills && job.skills.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skills Required</Text>
              <View style={styles.skillsContainer}>
                {job.skills.map((skill, index) => (
                  <View key={index} style={styles.skillTag}>
                    <Text style={styles.skillText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {company && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About Company</Text>
              <Text style={styles.sectionText}>
                {company.companyDescription || 'No description available'}
              </Text>
              {company.website && (
                <TouchableOpacity style={styles.websiteButton} onPress={handleOpenWebsite}>
                  <Ionicons name="globe-outline" size={16} color="#4f46e5" />
                  <Text style={styles.websiteText}>Visit Website</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {job.postedDate && (
            <View style={styles.postedDate}>
              <Ionicons name="calendar-outline" size={14} color="#9ca3af" />
              <Text style={styles.postedDateText}>
                Posted on {new Date(job.postedDate).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={24} color="#4f46e5" />
        </TouchableOpacity>

        {canApply ? (
          <TouchableOpacity
            style={[styles.applyButton, applying && styles.applyButtonDisabled]}
            onPress={handleApply}
            disabled={applying}
          >
            {applying ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#fff" />
                <Text style={styles.applyButtonText}>Apply Now</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (job.isApplied || hasApplied) ? (
          <View style={styles.appliedButton}>
            <Ionicons name="checkmark-circle" size={20} color="#6b7280" />
            <Text style={styles.appliedButtonText}>Applied</Text>
          </View>
        ) : !token ? (
          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Ionicons name="log-in-outline" size={20} color="#fff" />
            <Text style={styles.applyButtonText}>Login to Apply</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Modal
        visible={applyModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setApplyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!token ? (
              <>
                <Text style={styles.modalTitle}>Login Required</Text>
                <Text style={styles.modalText}>Please login to apply for this job.</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.modalCancelButton}
                    onPress={() => setApplyModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.modalPrimaryButton}
                    onPress={() => {
                      setApplyModalVisible(false);
                      navigation.navigate('Login');
                    }}
                  >
                    <Text style={styles.modalPrimaryText}>Login</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : isInterviewer ? (
              <>
                <Text style={styles.modalTitle}>Access Denied</Text>
                <Text style={styles.modalText}>Interviewers cannot apply for jobs.</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.modalPrimaryButton}
                    onPress={() => setApplyModalVisible(false)}
                  >
                    <Text style={styles.modalPrimaryText}>OK</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.modalTitle}>Apply for Job</Text>
                <Text style={styles.modalText}>Are you sure you want to apply for {job?.title}?</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.modalCancelButton}
                    onPress={() => setApplyModalVisible(false)}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.modalPrimaryButton}
                    onPress={confirmApply}
                    disabled={applying}
                  >
                    <Text style={styles.modalPrimaryText}>{applying ? 'Applying...' : 'Apply'}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={successModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={48} color="#059669" style={{alignSelf: 'center', marginBottom: 12}} />
            <Text style={styles.modalTitle}>Success!</Text>
            <Text style={styles.modalText}>Your application has been submitted successfully!</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalPrimaryButton}
                onPress={() => setSuccessModalVisible(false)}
              >
                <Text style={styles.modalPrimaryText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  function getStatusColor(status?: string | null): string {
    switch (status) {
      case 'accepted': return '#059669';
      case 'rejected': return '#dc2626';
      case 'reviewing': return '#f59e0b';
      default: return '#6b7280';
    }
  }

  function getStatusText(status?: string | null): string {
    switch (status) {
      case 'accepted': return 'Application Accepted';
      case 'rejected': return 'Application Rejected';
      case 'reviewing': return 'Under Review';
      case 'applied': return 'Application Submitted';
      default: return 'Applied';
    }
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 14,
    color: '#64748b',
    fontSize: 15,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 24,
  },
  errorText: {
    marginTop: 14,
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
    fontWeight: '500',
  },
  retryButton: {
    marginTop: 24,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  backButton: {
    marginTop: 14,
  },
  backButtonText: {
    color: '#64748b',
    fontWeight: '500',
    fontSize: 15,
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  companyIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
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
  companyIconText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  company: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 16,
    fontWeight: '500',
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  metaText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  salaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  salaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  sectionText: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
    fontWeight: '400',
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillTag: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  skillText: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
  },
  websiteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  websiteText: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
  },
  postedDate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 24,
  },
  postedDateText: {
    fontSize: 13,
    color: '#94a3b8',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  shareButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  applyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonDisabled: {
    opacity: 0.7,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  ownerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#ecfdf5',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  ownerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  appliedButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#f1f5f9',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  appliedButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#dc2626',
    paddingVertical: 16,
    borderRadius: 14,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 20, padding: 24, width: '85%', maxWidth: 340, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: '600', color: '#1e293b', marginBottom: 10, letterSpacing: -0.3 },
  modalText: { fontSize: 15, color: '#64748b', marginBottom: 24, lineHeight: 22 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancelButton: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#f1f5f9' },
  modalCancelText: { fontSize: 15, color: '#64748b', fontWeight: '600' },
  modalPrimaryButton: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#4f46e5', shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 3 },
  modalPrimaryText: { fontSize: 15, color: 'white', fontWeight: '600' },
});

export default JobDetailsScreen;
