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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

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
      console.log('Registration error:', err.message);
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
          {icon && <Ionicons name={icon} size={20} color={Colors.input.icon} style={styles.inputIcon} />}
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            value={value ?? formData[field] as string}
            onChangeText={(text) => updateField(field, text)}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry}
            placeholderTextColor={Colors.input.placeholder}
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
                color={Colors.input.icon}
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
                color={formData.userType === 'jobSeeker' ? Colors.text.inverse : Colors.primary}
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
                color={formData.userType === 'employer' ? Colors.text.inverse : Colors.secondary}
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
              <ActivityIndicator color={Colors.text.inverse} size="small" />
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
    backgroundColor: Colors.backgroundDark,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  title: {
    fontSize: FontSize.hero,
    fontWeight: FontWeight.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.lg,
    color: Colors.text.quaternary,
  },
  form: {
    backgroundColor: Colors.backgroundDark,
    borderRadius: BorderRadius.xxlg,
    padding: Spacing.xxl,
    gap: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...Shadow.lg,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    color: Colors.text.quaternary,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  userTypeContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.interviewer.inputBg,
    borderWidth: 2,
    borderColor: Colors.border.medium,
    gap: Spacing.sm,
  },
  userTypeButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  userTypeButtonActiveGreen: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  userTypeText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text.quaternary,
  },
  userTypeTextActive: {
    color: Colors.text.inverse,
  },
  userTypeTextActiveGreen: {
    color: Colors.text.inverse,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.interviewer.inputBg,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: Colors.status.error,
  },
  inputIcon: {
    marginRight: Spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.lg,
    fontSize: FontSize.lg,
    color: Colors.text.inverse,
  },
  eyeButton: {
    padding: Spacing.xs,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
    fontWeight: FontWeight.medium,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.text.inverse,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xxl,
  },
  footerText: {
    color: Colors.text.quaternary,
    fontSize: FontSize.md,
  },
  linkText: {
    color: Colors.primaryLight,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});

export default RegisterScreen;
