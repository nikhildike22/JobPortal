import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const userAny = user as any;
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: userAny?.location || '',
    experience: userAny?.experience || '',
    companyCName: userAny?.companyCName || '',
    companyDescription: userAny?.companyDescription || '',
    website: userAny?.website || '',
    skills: userAny?.skills?.join(', ') || '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    setLoading(true);
    try {
      const skillsArray = formData.skills
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s);

      const updateData: any = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        location: formData.location.trim() || undefined,
        experience: formData.experience.trim() || undefined,
        skills: skillsArray.length > 0 ? skillsArray : undefined,
      };

      // Add employer-specific fields if user is employer
      if (userAny?.userType === 'employer') {
        updateData.companyCName = formData.companyCName.trim() || undefined;
        updateData.companyDescription = formData.companyDescription.trim() || undefined;
        updateData.website = formData.website.trim() || undefined;
      }

      const updatedUser = await apiService.updateProfile(updateData);
      
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }, [formData, navigation, userAny]);

  const isEmployer = userAny?.userType === 'employer';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.form}>
        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Full Name *"
            value={formData.name}
            onChangeText={(value) => handleChange('name', value)}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            value={formData.email}
            onChangeText={(value) => handleChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#9ca3af"
            editable={false}
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="call-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={formData.phone}
            onChangeText={(value) => handleChange('phone', value)}
            keyboardType="phone-pad"
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Location"
            value={formData.location}
            onChangeText={(value) => handleChange('location', value)}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="briefcase-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Experience (e.g., 3 years)"
            value={formData.experience}
            onChangeText={(value) => handleChange('experience', value)}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="code-slash-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Skills (comma separated, e.g., React, Node.js)"
            value={formData.skills}
            onChangeText={(value) => handleChange('skills', value)}
            placeholderTextColor="#9ca3af"
          />
        </View>

        {isEmployer && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Company Information</Text>
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="business-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Company Name"
                value={formData.companyCName}
                onChangeText={(value) => handleChange('companyCName', value)}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="document-text-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Company Description"
                value={formData.companyDescription}
                onChangeText={(value) => handleChange('companyDescription', value)}
                multiline
                numberOfLines={3}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="globe-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Website (e.g., https://example.com)"
                value={formData.website}
                onChangeText={(value) => handleChange('website', value)}
                keyboardType="url"
                autoCapitalize="none"
                placeholderTextColor="#9ca3af"
              />
            </View>
          </>
        )}

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f9fafb' 
  },
  form: { 
    padding: 20, 
    gap: 16 
  },
  sectionHeader: {
    marginTop: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'white', 
    borderRadius: 12, 
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputIcon: { 
    marginRight: 8 
  },
  input: { 
    flex: 1, 
    paddingVertical: 14, 
    fontSize: 16, 
    color: '#111827' 
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: { 
    backgroundColor: '#4f46e5', 
    paddingVertical: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 16 
  },
  buttonDisabled: { 
    opacity: 0.7 
  },
  buttonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },
});

export default EditProfileScreen;
