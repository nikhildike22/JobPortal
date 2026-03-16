import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Application } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AppliedJobsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchApplications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await apiService.getMyApplications();
      console.log('AppliedJobsScreen - Applications received:', data?.length || 0);
      if (data && data.length > 0) {
        console.log('AppliedJobsScreen - First app status:', data[0].status);
      }
      setApplications(data);
    } catch (error) {
      console.log('Failed to fetch applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const timeoutId = setTimeout(() => {
        fetchApplications();
      }, 500);
      return () => clearTimeout(timeoutId);
    }, [fetchApplications])
  );

  const handleRefresh = () => {
    fetchApplications(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#059669';
      case 'rejected': return '#dc2626';
      default: return '#f59e0b';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'accepted': return 'Selected';
      case 'rejected': return 'Not Selected';
      default: return status;
    }
  };

  const renderApplication = ({ item }: { item: Application }) => {
    const job = typeof item.job === 'object' ? item.job : null;
    
    let companyName = 'Company';
    let companyInitial = 'J';
    if (job) {
      if (typeof job.company === 'object' && job.company !== null) {
        companyName = (job.company as any).companyCName || 'Company';
        companyInitial = companyName.charAt(0).toUpperCase();
      } else if (typeof job.company === 'string') {
        companyName = job.company || 'Company';
        companyInitial = companyName.charAt(0).toUpperCase();
      }
    }

    const interviewer = (item as any).interviewer;
    const interviewerName = interviewer?.name || null;
    
    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => {
          const jobId = typeof item.job === 'object' ? (item.job as any)?._id : item.job;
          jobId && navigation.navigate('JobDetails', { jobId });
        }}
      >
        <View style={styles.cardHeader}>
          <View style={styles.jobIcon}>
            <Text style={styles.jobIconText}>{companyInitial}</Text>
          </View>
          <View style={styles.jobInfo}>
            <Text style={styles.jobTitle}>{job?.title || 'Job'}</Text>
            <Text style={styles.jobCompany}>{companyName}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
          </View>
        </View>
        {interviewerName && (
          <View style={styles.interviewerRow}>
            <Ionicons name="person-outline" size={14} color="#6b7280" />
            <Text style={styles.interviewerText}>Interviewed by {interviewerName}</Text>
          </View>
        )}
        <View style={styles.cardFooter}>
          <Ionicons name="calendar-outline" size={16} color="#6b7280" />
          <Text style={styles.dateText}>
            Applied on {new Date(item.appliedAt || item.appliedDate || '').toLocaleDateString()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={applications}
        renderItem={renderApplication}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4f46e5']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No applications yet</Text>
            <Text style={styles.emptySubtext}>Start applying for jobs</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1f5f9' },
  listContent: { padding: 16, paddingTop: 8 },
  card: { 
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
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  jobIcon: { 
    width: 54, 
    height: 54, 
    borderRadius: 16, 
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
  statusBadge: { 
    paddingHorizontal: 14, 
    paddingVertical: 6, 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  statusText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize', letterSpacing: 0.3 },
  interviewerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  interviewerText: { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  cardFooter: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    marginTop: 16, 
    paddingTop: 14, 
    borderTopWidth: 1, 
    borderTopColor: '#f1f5f9' 
  },
  dateText: { fontSize: 13, color: '#94a3b8', fontWeight: '500' },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 18, color: '#64748b', marginTop: 18, fontWeight: '700', letterSpacing: -0.3 },
  emptySubtext: { fontSize: 14, color: '#94a3b8', marginTop: 8 },
});

export default AppliedJobsScreen;
