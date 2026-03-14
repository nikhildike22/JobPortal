import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, isAuthenticated, isInterviewer, isEmployer } = useAuth();

  const handleLogin = () => navigation.navigate('Login');
  const handleRegister = () => navigation.navigate('Register');
  const handleInterviewerLogin = () => navigation.navigate('InterviewerLogin');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Find Your Dream Job</Text>
          <Text style={styles.heroSubtitle}>
            Discover thousands of job listings from top companies worldwide
          </Text>
          
          {!isAuthenticated ? (
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
                <Text style={styles.primaryButtonText}>Sign In</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={handleRegister}>
                <Text style={styles.secondaryButtonText}>Get Started</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.interviewerButton} onPress={handleInterviewerLogin}>
                <Text style={styles.interviewerButtonText}>Interviewer Login</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome back, {user?.name}!</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Why Choose JobHub?</Text>
        
        <View style={styles.featureCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-circle" size={32} color="#4f46e5" />
          </View>
          <Text style={styles.featureTitle}>Easy to Use</Text>
          <Text style={styles.featureDescription}>Simple and intuitive interface for job searching</Text>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="people" size={32} color="#7c3aed" />
          </View>
          <Text style={styles.featureTitle}>Top Companies</Text>
          <Text style={styles.featureDescription}>Job opportunities from leading companies worldwide</Text>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="globe" size={32} color="#059669" />
          </View>
          <Text style={styles.featureTitle}>Global Opportunities</Text>
          <Text style={styles.featureDescription}>Find jobs in your preferred location</Text>
        </View>
      </View>

      <View style={styles.ctaSection}>
        <Text style={styles.ctaTitle}>Ready to Find Your Next Job?</Text>
        <Text style={styles.ctaSubtitle}>Browse thousands of job listings and apply today</Text>
        {isAuthenticated ? (
          <TouchableOpacity 
            style={styles.ctaButton}
            onPress={() => navigation.navigate('Main', { screen: 'Jobs' } as any)}
          >
            <Text style={styles.ctaButtonText}>Explore Jobs</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.ctaButton} onPress={handleRegister}>
            <Text style={styles.ctaButtonText}>Get Started</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2024 JobHub. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  heroSection: {
    backgroundColor: '#4f46e5',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  heroContent: { alignItems: 'center' },
  heroTitle: { fontSize: 32, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 12 },
  heroSubtitle: { fontSize: 18, color: '#c7d2fe', textAlign: 'center', marginBottom: 24 },
  buttonContainer: { width: '100%', gap: 12 },
  primaryButton: { backgroundColor: 'white', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  primaryButtonText: { color: '#4f46e5', fontSize: 18, fontWeight: '600' },
  secondaryButton: { backgroundColor: '#3730a3', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: 'white/20' },
  secondaryButtonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  interviewerButton: { backgroundColor: '#059669', paddingVertical: 14, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: 'white/20' },
  interviewerButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  welcomeContainer: { alignItems: 'center', gap: 12 },
  welcomeText: { fontSize: 20, color: 'white', fontWeight: '600' },
  featuresSection: { padding: 20 },
  sectionTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: 24 },
  featureCard: { backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  iconContainer: { width: 64, height: 64, borderRadius: 16, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  featureTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 8 },
  featureDescription: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  ctaSection: { backgroundColor: '#4f46e5', padding: 30, alignItems: 'center' },
  ctaTitle: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  ctaSubtitle: { fontSize: 16, color: '#c7d2fe', marginBottom: 20 },
  ctaButton: { backgroundColor: 'white', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12 },
  ctaButtonText: { color: '#4f46e5', fontSize: 16, fontWeight: '600' },
  footer: { padding: 20, alignItems: 'center' },
  footerText: { color: '#6b7280', fontSize: 14 },
});

export default HomeScreen;
