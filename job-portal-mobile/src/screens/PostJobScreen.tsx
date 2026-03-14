import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const PostJobScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { isEmployer, user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    salary: '',
    location: '',
    jobType: 'Full-time',
    experienceLevel: 'Mid',
    skills: '',
  });
  const [loading, setLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isEmployer) {
      setAccessDenied(true);
    }
  }, [isEmployer]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const initialFormData = {
    title: '',
    description: '',
    requirements: '',
    salary: '',
    location: '',
    jobType: 'Full-time',
    experienceLevel: 'Mid',
    skills: '',
  };

  const handleSubmit = async () => {
    if (!isEmployer) {
      Alert.alert('Access Denied', 'Only employers can post jobs. Please register as an employer to post jobs.');
      return;
    }

    if (!formData.title || !formData.description || !formData.location || !formData.salary) {
      Alert.alert('Error', 'Please fill in all required fields (title, description, location, salary)');
      return;
    }

    setLoading(true);
    try {
      console.log('Creating job...');
      await apiService.createJob({
        title: formData.title,
        description: formData.description,
        requirements: formData.requirements.split(',').map(s => s.trim()).filter(s => s),
        salary: formData.salary,
        location: formData.location,
        jobType: formData.jobType,
        experienceLevel: formData.experienceLevel,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
      });
      
      console.log('Job created, clearing form...');
      setFormData(initialFormData);
      setSuccessMessage('Job posted successfully! You can post another job.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (error: any) {
      console.error('Error posting job:', error);
      Alert.alert('Error', error.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance'];
  const experienceLevels = ['Entry', 'Mid', 'Senior'];

  if (accessDenied || !isEmployer) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDeniedContainer}>
          <Ionicons name="lock-closed-outline" size={64} color="#dc2626" />
          <Text style={styles.accessDeniedTitle}>Access Denied</Text>
          <Text style={styles.accessDeniedText}>
            Only employers can post jobs. Please register as an employer to post jobs.
          </Text>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          {successMessage ? (
            <View style={styles.successMessage}>
              <Ionicons name="checkmark-circle" size={20} color="#059669" />
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}
          
          <View style={styles.inputContainer}>
            <Ionicons name="briefcase-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Job Title *"
              value={formData.title}
              onChangeText={(value) => handleChange('title', value)}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="document-text-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Job Description *"
              value={formData.description}
              onChangeText={(value) => handleChange('description', value)}
              multiline
              numberOfLines={4}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="list-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Requirements (comma separated)"
              value={formData.requirements}
              onChangeText={(value) => handleChange('requirements', value)}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="cash-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Salary (e.g., $50,000 - $70,000)"
              value={formData.salary}
              onChangeText={(value) => handleChange('salary', value)}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="location-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Location *"
              value={formData.location}
              onChangeText={(value) => handleChange('location', value)}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <Text style={styles.label}>Job Type</Text>
          <View style={styles.chipContainer}>
            {jobTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.chip, formData.jobType === type && styles.chipActive]}
                onPress={() => handleChange('jobType', type)}
              >
                <Text style={[styles.chipText, formData.jobType === type && styles.chipTextActive]}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Experience Level</Text>
          <View style={styles.chipContainer}>
            {experienceLevels.map((level) => (
              <TouchableOpacity
                key={level}
                style={[styles.chip, formData.experienceLevel === level && styles.chipActive]}
                onPress={() => handleChange('experienceLevel', level)}
              >
                <Text style={[styles.chipText, formData.experienceLevel === level && styles.chipTextActive]}>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="code-slash-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Skills (comma separated)"
              value={formData.skills}
              onChangeText={(value) => handleChange('skills', value)}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            <Ionicons name="send" size={20} color="white" />
            <Text style={styles.buttonText}>{loading ? 'Posting...' : 'Post Job'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  scrollContent: { padding: 16 },
  form: { gap: 12 },
  successMessage: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ecfdf5', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#059669' },
  successText: { flex: 1, fontSize: 14, color: '#059669', fontWeight: '500' },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: 'white', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  inputIcon: { marginRight: 8, marginTop: 6 },
  input: { flex: 1, paddingVertical: 8, fontSize: 16, color: '#111827' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 8, marginBottom: 4 },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e5e7eb' },
  chipActive: { backgroundColor: '#4f46e5' },
  chipText: { fontSize: 14, color: '#6b7280' },
  chipTextActive: { color: 'white' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#4f46e5', paddingVertical: 16, borderRadius: 12, marginTop: 16 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  accessDeniedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  accessDeniedTitle: { fontSize: 22, fontWeight: 'bold', color: '#dc2626', marginTop: 16, marginBottom: 8 },
  accessDeniedText: { fontSize: 16, color: '#6b7280', textAlign: 'center', marginBottom: 24 },
  backButton: { backgroundColor: '#4f46e5', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12 },
  backButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});

export default PostJobScreen;
