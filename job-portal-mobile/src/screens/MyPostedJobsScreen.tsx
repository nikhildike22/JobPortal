import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Modal, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Job } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MyPostedJobsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<string | null>(null);

  const fetchJobs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await apiService.getCompanyJobs();
      setJobs(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load your jobs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchJobs();
    }, [fetchJobs])
  );

  const handleDeleteJob = (jobId: string) => {
    setJobToDelete(jobId);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!jobToDelete) return;
    
    try {
      await apiService.deleteJob(jobToDelete);
      setDeleteModalVisible(false);
      setJobToDelete(null);
      fetchJobs();
    } catch (error: any) {
      console.error('Delete failed:', error);
      setDeleteModalVisible(false);
    }
  };

  const handleViewApplications = (jobId: string) => {
    navigation.navigate('ViewApplications', { jobId });
  };

  const renderJobItem = ({ item }: { item: Job }) => (
    <View style={styles.jobCard}>
      <View style={styles.jobHeader}>
        <View style={styles.jobIcon}>
          <Text style={styles.jobIconText}>{item.title.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.jobInfo}>
          <Text style={styles.jobTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.jobCompany}>{item.location || 'Location not specified'}</Text>
        </View>
      </View>
      
      <View style={styles.jobDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color="#6b7280" />
          <Text style={styles.detailText}>{item.location || 'N/A'}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color="#6b7280" />
          <Text style={styles.detailText}>{item.jobType || 'Full-time'}</Text>
        </View>
        {item.salary && (
          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={16} color="#6b7280" />
            <Text style={styles.detailText}>{item.salary}</Text>
          </View>
        )}
      </View>

      <View style={styles.jobActions}>
        <TouchableOpacity 
          style={styles.applicationsButton}
          onPress={() => handleViewApplications(item._id)}
        >
          <Ionicons name="people-outline" size={18} color="#4f46e5" />
          <Text style={styles.applicationsButtonText}>
            {item.applications?.length || 0} Applications
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => {
            console.log('Delete pressed for job:', item._id);
            handleDeleteJob(item._id);
          }}
        >
          <Text style={{color: '#dc2626', fontWeight: 'bold'}}>DEL</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading your jobs...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={jobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={jobs.length === 0 ? styles.emptyListContent : styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchJobs(true)} colors={['#4f46e5']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No jobs posted yet</Text>
            <Text style={styles.emptySubtext}>Post your first job from Profile</Text>
          </View>
        }
      />

      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Job</Text>
            <Text style={styles.modalText}>Are you sure you want to delete this job?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setJobToDelete(null);
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalDeleteButton}
                onPress={confirmDelete}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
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
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1f5f9' },
  loadingText: { marginTop: 14, color: '#64748b', fontSize: 15 },
  listContent: { padding: 16, paddingTop: 8 },
  emptyListContent: { flexGrow: 1 },
  jobCard: { 
    backgroundColor: '#ffffff', 
    borderRadius: 18, 
    padding: 18, 
    marginBottom: 14, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.08, 
    shadowRadius: 10, 
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  jobHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  jobIcon: { 
    width: 52, 
    height: 52, 
    borderRadius: 14, 
    backgroundColor: '#4f46e5', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 14,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  jobIconText: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 5, letterSpacing: -0.3 },
  jobCompany: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  jobDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 14 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  jobActions: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderTopColor: '#f1f5f9', 
    paddingTop: 14 
  },
  applicationsButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    backgroundColor: '#eef2ff', 
    paddingVertical: 10, 
    paddingHorizontal: 14, 
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  applicationsButtonText: { fontSize: 14, color: '#4f46e5', fontWeight: '600' },
  deleteButton: { 
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 18, color: '#64748b', marginTop: 18, fontWeight: '700', letterSpacing: -0.3 },
  emptySubtext: { fontSize: 14, color: '#94a3b8', marginTop: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { 
    backgroundColor: '#ffffff', 
    borderRadius: 20, 
    padding: 24, 
    width: '85%', 
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginBottom: 10, letterSpacing: -0.3 },
  modalText: { fontSize: 15, color: '#64748b', marginBottom: 24, lineHeight: 22 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancelButton: { 
    paddingVertical: 12, 
    paddingHorizontal: 20, 
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  modalCancelText: { fontSize: 15, color: '#64748b', fontWeight: '600' },
  modalDeleteButton: { 
    paddingVertical: 12, 
    paddingHorizontal: 20, 
    borderRadius: 12, 
    backgroundColor: '#dc2626',
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  modalDeleteText: { fontSize: 15, color: '#ffffff', fontWeight: '700' },
});

export default MyPostedJobsScreen;
