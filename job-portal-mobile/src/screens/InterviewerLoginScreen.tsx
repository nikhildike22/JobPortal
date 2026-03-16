import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const InterviewerLoginScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { interviewerLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await interviewerLogin(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="briefcase" size={48} color="#fff" />
          </View>
          <Text style={styles.title}>Interviewer Login</Text>
          <Text style={styles.subtitle}>Sign in to manage interviews</Text>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color={Colors.status.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color={Colors.input.icon} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Colors.input.placeholder}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color={Colors.input.icon} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor={Colors.input.placeholder}
            />
            <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.input.icon} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('InterviewerRegister')}>
            <Text style={styles.linkText}>Register</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.backLink} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.backLinkText}>Back to Job Seeker Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.xxxl },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  iconContainer: { 
    width: 88, 
    height: 88, 
    borderRadius: BorderRadius.xxlg, 
    backgroundColor: 'rgba(79, 70, 229, 0.3)', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  title: { fontSize: FontSize.hero, fontWeight: FontWeight.bold, color: Colors.text.inverse, marginBottom: Spacing.sm, letterSpacing: -0.5 },
  subtitle: { fontSize: FontSize.lg, color: Colors.text.quaternary, textAlign: 'center' },
  errorContainer: { 
    flexDirection: 'row', 
    alignItems: 'center',
    backgroundColor: Colors.status.errorBg, 
    padding: Spacing.md, 
    borderRadius: BorderRadius.lg, 
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorText: { color: '#fca5a5', textAlign: 'center', flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  form: { 
    backgroundColor: Colors.backgroundDark, 
    borderRadius: BorderRadius.xxlg, 
    padding: Spacing.xxl, 
    gap: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...Shadow.lg,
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
  inputIcon: { marginRight: Spacing.md },
  input: { flex: 1, paddingVertical: Spacing.lg, fontSize: FontSize.lg, color: Colors.text.inverse },
  eyeButton: { padding: Spacing.xs },
  button: { 
    backgroundColor: Colors.primary, 
    paddingVertical: Spacing.lg, 
    borderRadius: BorderRadius.lg, 
    alignItems: 'center',
    marginTop: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.text.inverse, fontSize: FontSize.xl, fontWeight: FontWeight.semibold, letterSpacing: 0.3 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xxl },
  footerText: { color: Colors.text.quaternary, fontSize: FontSize.md },
  linkText: { color: Colors.primaryLight, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  backLink: { alignItems: 'center', marginTop: Spacing.xl },
  backLinkText: { color: Colors.text.quaternary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
});

export default InterviewerLoginScreen;
