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
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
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
      setJob(data);
      if (data?.isApplied) {
        setHasApplied(true);
      }
    } catch (err: any) {
      console.error('JobDetailsScreen - Error:', err);
      setError(err.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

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
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  backButton: {
    marginTop: 12,
  },
  backButtonText: {
    color: '#6b7280',
    fontWeight: '500',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  companyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  companyIconText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  company: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
  },
  salaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
  },
  salaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '500',
  },
  websiteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  websiteText: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '500',
  },
  postedDate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  postedDateText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 12,
  },
  applyButtonDisabled: {
    opacity: 0.7,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  ownerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ecfdf5',
    paddingVertical: 14,
    borderRadius: 12,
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
    gap: 8,
    backgroundColor: '#f3f4f6',
    paddingVertical: 14,
    borderRadius: 12,
  },
  appliedButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#dc2626',
    paddingVertical: 14,
    borderRadius: 12,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 12, padding: 24, width: '80%', maxWidth: 320 },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 8 },
  modalText: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancelButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  modalCancelText: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  modalPrimaryButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#4f46e5' },
  modalPrimaryText: { fontSize: 14, color: 'white', fontWeight: '600' },
});

export default JobDetailsScreen;
