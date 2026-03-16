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
            <Ionicons name="briefcase-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Job Title *"
              value={formData.title}
              onChangeText={(value) => handleChange('title', value)}
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="document-text-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Job Description *"
              value={formData.description}
              onChangeText={(value) => handleChange('description', value)}
              multiline
              numberOfLines={4}
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="list-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Requirements (comma separated)"
              value={formData.requirements}
              onChangeText={(value) => handleChange('requirements', value)}
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="cash-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Salary (e.g., $50,000 - $70,000)"
              value={formData.salary}
              onChangeText={(value) => handleChange('salary', value)}
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="location-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Location *"
              value={formData.location}
              onChangeText={(value) => handleChange('location', value)}
              placeholderTextColor="#94a3b8"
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
            <Ionicons name="code-slash-outline" size={20} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Skills (comma separated)"
              value={formData.skills}
              onChangeText={(value) => handleChange('skills', value)}
              placeholderTextColor="#94a3b8"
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
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scrollContent: { padding: 20 },
  form: { gap: 16 },
  successMessage: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    backgroundColor: '#ecfdf5', 
    padding: 14, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#a7f3d0',
    marginBottom: 8,
  },
  successText: { flex: 1, fontSize: 14, color: '#059669', fontWeight: '600' },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    backgroundColor: '#ffffff', 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  inputIcon: { marginRight: 12, marginTop: 2 },
  input: { flex: 1, paddingVertical: 2, fontSize: 15, color: '#1e293b' },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#475569', 
    marginTop: 8, 
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: -0.2,
  },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { 
    paddingHorizontal: 18, 
    paddingVertical: 10, 
    borderRadius: 20, 
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipActive: { 
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  chipText: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  chipTextActive: { color: '#ffffff' },
  button: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    backgroundColor: '#4f46e5', 
    paddingVertical: 18, 
    borderRadius: 14, 
    marginTop: 20,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: 'white', fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  accessDeniedContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 24,
    backgroundColor: '#f1f5f9',
  },
  accessDeniedTitle: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: '#dc2626', 
    marginTop: 20, 
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  accessDeniedText: { 
    fontSize: 15, 
    color: '#64748b', 
    textAlign: 'center', 
    marginBottom: 28,
    lineHeight: 22,
  },
  backButton: { 
    backgroundColor: '#4f46e5', 
    paddingVertical: 16, 
    paddingHorizontal: 36, 
    borderRadius: 14,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  backButtonText: { 
    color: 'white', 
    fontSize: 16, 
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

export default PostJobScreen;
