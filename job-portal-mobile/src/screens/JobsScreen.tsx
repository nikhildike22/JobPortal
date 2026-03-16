import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { Job } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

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
  const filterTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchJobs = useCallback(async (filterParams?: { location: string; jobType: string; skills: string }) => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getJobs(filterParams?.location || filterParams?.jobType || filterParams?.skills ? filterParams : undefined);
      setJobs(data || []);
    } catch (err: any) {
      console.log('Failed to fetch jobs:', err.message);
      setError(err.message || 'Failed to load jobs. Make sure the backend is running.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      fetchJobs();
    }
  }, [isFocused, fetchJobs]);

  useEffect(() => {
    if (filterTimeoutRef.current) {
      clearTimeout(filterTimeoutRef.current);
    }
    filterTimeoutRef.current = setTimeout(() => {
      fetchJobs(filters);
    }, 500);
    return () => {
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current);
      }
    };
  }, [filters, fetchJobs]);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleRetry = () => {
    fetchJobs(filters);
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
            <Ionicons name="location-outline" size={16} color={Colors.text.tertiary} />
            <Text style={styles.detailText}>{item.location || 'Not specified'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color={Colors.text.tertiary} />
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
          <ActivityIndicator size="large" color={Colors.primary} />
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
          <Ionicons name="filter" size={20} color={Colors.primary} />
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
            onSubmitEditing={() => fetchJobs(filters)}
            placeholderTextColor={Colors.input.placeholder}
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
            onSubmitEditing={() => fetchJobs(filters)}
            placeholderTextColor={Colors.input.placeholder}
          />
        </View>
      )}

      <FlatList
        data={jobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={jobs.length === 0 ? styles.emptyListContent : styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
          setRefreshing(true);
          fetchJobs(filters);
        }} colors={[Colors.primary]} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color={Colors.border.dark} />
            <Text style={styles.emptyText}>No jobs found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: Spacing.lg, 
    paddingVertical: Spacing.lg, 
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.medium,
    ...Shadow.sm,
  },
  headerTitle: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text.primary, letterSpacing: -0.5 },
  filterButton: { 
    padding: Spacing.sm, 
    backgroundColor: Colors.primaryBg, 
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: Spacing.md, color: Colors.text.tertiary, fontSize: FontSize.lg },
  errorBanner: { 
    backgroundColor: Colors.status.errorBg, 
    paddingHorizontal: Spacing.lg, 
    paddingVertical: Spacing.md, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  errorText: { color: Colors.status.error, flex: 1, marginRight: Spacing.md, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  retryButton: { backgroundColor: Colors.status.error, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm },
  retryText: { color: Colors.text.inverse, fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  filtersContainer: { 
    padding: Spacing.lg, 
    backgroundColor: Colors.surface, 
    borderBottomWidth: 1, 
    borderBottomColor: Colors.border.medium,
    gap: Spacing.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xs,
    ...Shadow.sm,
  },
  filterInput: { 
    backgroundColor: Colors.input.background, 
    borderRadius: BorderRadius.md, 
    paddingHorizontal: Spacing.lg, 
    paddingVertical: Spacing.md, 
    fontSize: FontSize.lg, 
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border.medium,
  },
  filterRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  filterChip: { 
    paddingHorizontal: Spacing.lg, 
    paddingVertical: Spacing.sm, 
    borderRadius: BorderRadius.full, 
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border.medium,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: FontSize.sm, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  filterChipTextActive: { color: Colors.text.inverse },
  listContent: { padding: Spacing.lg, paddingTop: Spacing.sm },
  emptyListContent: { flexGrow: 1 },
  jobCard: { 
    backgroundColor: Colors.surface, 
    borderRadius: BorderRadius.xl, 
    padding: Spacing.lg, 
    marginBottom: Spacing.md, 
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  jobHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  jobIcon: { 
    width: 52, 
    height: 52, 
    borderRadius: BorderRadius.lg, 
    backgroundColor: Colors.primary, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  jobIconText: { color: Colors.text.inverse, fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.text.primary, marginBottom: Spacing.xs, letterSpacing: -0.2 },
  jobCompany: { fontSize: FontSize.md, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  jobDetails: { flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border.light },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  detailText: { fontSize: FontSize.sm, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  skillTag: { 
    backgroundColor: Colors.primaryBg, 
    paddingHorizontal: Spacing.md, 
    paddingVertical: Spacing.xs, 
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  skillText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: FontSize.xxl, color: Colors.text.tertiary, marginTop: Spacing.lg, fontWeight: FontWeight.semibold, letterSpacing: -0.3 },
  emptySubtext: { fontSize: FontSize.md, color: Colors.text.quaternary, marginTop: Spacing.xs },
});

export default JobsScreen;
