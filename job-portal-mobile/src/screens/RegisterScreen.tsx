import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  userType: 'jobSeeker' | 'employer';
}

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { register } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    userType: 'jobSeeker',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const updateField = useCallback((field: keyof FormData, value: string | 'jobSeeker' | 'employer') => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleRegister = useCallback(async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        userType: formData.userType,
        phone: formData.phone.trim() || undefined,
      });
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }, [formData, register, validateForm]);

  const renderInput = (
    field: keyof FormData,
    placeholder: string,
    options: {
      icon?: keyof typeof Ionicons.glyphMap;
      keyboardType?: 'default' | 'email-address' | 'phone-pad';
      secureTextEntry?: boolean;
      maxLength?: number;
      value?: string;
    } = {}
  ) => {
    const { icon, keyboardType = 'default', secureTextEntry, maxLength, value } = options;
    const error = errors[field];

    return (
      <View>
        <View style={[styles.inputContainer, error && styles.inputError]}>
          {icon && <Ionicons name={icon} size={20} color="#9ca3af" style={styles.inputIcon} />}
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            value={value ?? formData[field] as string}
            onChangeText={(text) => updateField(field, text)}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry}
            placeholderTextColor="#9ca3af"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={maxLength}
            editable={!loading}
          />
          {field === 'password' && (
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#9ca3af"
              />
            </TouchableOpacity>
          )}
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join JobHub Today</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>I am a</Text>
          <View style={styles.userTypeContainer}>
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                formData.userType === 'jobSeeker' && styles.userTypeButtonActive,
              ]}
              onPress={() => updateField('userType', 'jobSeeker')}
              disabled={loading}
            >
              <Ionicons
                name="person"
                size={24}
                color={formData.userType === 'jobSeeker' ? '#fff' : '#4f46e5'}
              />
              <Text
                style={[
                  styles.userTypeText,
                  formData.userType === 'jobSeeker' && styles.userTypeTextActive,
                ]}
              >
                Job Seeker
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                formData.userType === 'employer' && styles.userTypeButtonActiveGreen,
              ]}
              onPress={() => updateField('userType', 'employer')}
              disabled={loading}
            >
              <Ionicons
                name="business"
                size={24}
                color={formData.userType === 'employer' ? '#fff' : '#059669'}
              />
              <Text
                style={[
                  styles.userTypeText,
                  formData.userType === 'employer' && styles.userTypeTextActiveGreen,
                ]}
              >
                Employer
              </Text>
            </TouchableOpacity>
          </View>

          {renderInput('name', 'Full Name', { icon: 'person-outline' })}
          {renderInput('email', 'Email Address', { icon: 'mail-outline', keyboardType: 'email-address' })}
          {renderInput('password', 'Password (min 6 characters)', { icon: 'lock-closed-outline', secureTextEntry: !showPassword })}
          {renderInput('confirmPassword', 'Confirm Password', { icon: 'lock-closed-outline', secureTextEntry: !showPassword })}
          {renderInput('phone', 'Phone Number (optional)', { icon: 'call-outline', keyboardType: 'phone-pad', maxLength: 15 })}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
            <Text style={styles.linkText}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4f46e5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#c7d2fe',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  userTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  userTypeButtonActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  userTypeButtonActiveGreen: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
  },
  userTypeTextActive: {
    color: '#fff',
  },
  userTypeTextActiveGreen: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: '#dc2626',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  eyeButton: {
    padding: 4,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  button: {
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#c7d2fe',
    fontSize: 14,
  },
  linkText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default RegisterScreen;
