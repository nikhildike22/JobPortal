import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Job } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const JobsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ location: '', jobType: '', skills: '' });
  const [showFilters, setShowFilters] = useState(false);

  const fetchJobs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      
      const data = await apiService.getJobs(filters.location || filters.jobType || filters.skills ? filters : undefined);
      setJobs(data || []);
    } catch (err: any) {
      console.log('Failed to fetch jobs:', err.message);
      setError(err.message || 'Failed to load jobs. Make sure the backend is running.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters]);

  useEffect(() => {
    if (isFocused) {
      fetchJobs();
    }
  }, [isFocused, fetchJobs]);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleRetry = () => {
    fetchJobs();
  };

  const renderJobItem = ({ item }: { item: Job }) => {
    let companyName = 'Company';
    if (typeof item.company === 'object' && item.company !== null) {
      companyName = (item.company as any)?.companyCName || 'Company';
    } else if (typeof item.company === 'string') {
      companyName = item.company || 'Company';
    }
    
    return (
      <TouchableOpacity style={styles.jobCard} onPress={() => navigation.navigate('JobDetails', { jobId: item._id as string })}>
        <View style={styles.jobHeader}>
          <View style={styles.jobIcon}>
            <Text style={styles.jobIconText}>{companyName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.jobInfo}>
            <Text style={styles.jobTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.jobCompany}>{companyName}</Text>
          </View>
        </View>
        <View style={styles.jobDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color="#6b7280" />
            <Text style={styles.detailText}>{item.location || 'Not specified'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text style={styles.detailText}>{item.jobType || 'Full-time'}</Text>
          </View>
        </View>
        {item.skills && item.skills.length > 0 && (
          <View style={styles.skillsContainer}>
            {item.skills.slice(0, 3).map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Find Your Dream Job</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading jobs...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find Your Dream Job</Text>
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="filter" size={20} color="#4f46e5" />
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {showFilters && (
        <View style={styles.filtersContainer}>
          <TextInput
            style={styles.filterInput}
            placeholder="Location"
            value={filters.location}
            onChangeText={(value) => handleFilterChange('location', value)}
            placeholderTextColor="#9ca3af"
          />
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterChip, filters.jobType === '' && styles.filterChipActive]}
              onPress={() => handleFilterChange('jobType', '')}
            >
              <Text style={[styles.filterChipText, filters.jobType === '' && styles.filterChipTextActive]}>All</Text>
            </TouchableOpacity>
            {['Full-time', 'Part-time', 'Contract', 'Freelance'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.filterChip, filters.jobType === type && styles.filterChipActive]}
                onPress={() => handleFilterChange('jobType', type)}
              >
                <Text style={[styles.filterChipText, filters.jobType === type && styles.filterChipTextActive]}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.filterInput}
            placeholder="Skills (comma separated)"
            value={filters.skills}
            onChangeText={(value) => handleFilterChange('skills', value)}
            placeholderTextColor="#9ca3af"
          />
        </View>
      )}

      <FlatList
        data={jobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={jobs.length === 0 ? styles.emptyListContent : styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchJobs(true)} colors={['#4f46e5']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No jobs found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  filterButton: { padding: 8, backgroundColor: '#e0e7ff', borderRadius: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#6b7280' },
  errorBanner: { backgroundColor: '#fef2f2', padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  errorText: { color: '#dc2626', flex: 1, marginRight: 8 },
  retryButton: { backgroundColor: '#dc2626', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4 },
  retryText: { color: 'white', fontWeight: '600' },
  filtersContainer: { padding: 12, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', gap: 8 },
  filterInput: { backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#111827' },
  filterRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#f3f4f6' },
  filterChipActive: { backgroundColor: '#4f46e5' },
  filterChipText: { fontSize: 12, color: '#6b7280' },
  filterChipTextActive: { color: 'white' },
  listContent: { padding: 12 },
  emptyListContent: { flexGrow: 1 },
  jobCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  jobHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  jobIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  jobIconText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  jobCompany: { fontSize: 14, color: '#6b7280' },
  jobDetails: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailText: { fontSize: 13, color: '#6b7280' },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillTag: { backgroundColor: '#e0e7ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  skillText: { fontSize: 12, color: '#4f46e5' },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#6b7280', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
});

export default JobsScreen;
