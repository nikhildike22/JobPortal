import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, isAuthenticated, isInterviewer } = useAuth();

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
            <Ionicons name="checkmark-circle" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.featureTitle}>Easy to Use</Text>
          <Text style={styles.featureDescription}>Simple and intuitive interface for job searching</Text>
        </View>

        <View style={styles.featureCard}>
          <View style={[styles.iconContainer, { backgroundColor: '#f3e8ff' }]}>
            <Ionicons name="people" size={32} color="#7c3aed" />
          </View>
          <Text style={styles.featureTitle}>Top Companies</Text>
          <Text style={styles.featureDescription}>Job opportunities from leading companies worldwide</Text>
        </View>

        <View style={styles.featureCard}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.secondaryBg }]}>
            <Ionicons name="globe" size={32} color={Colors.secondary} />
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
  container: { flex: 1, backgroundColor: Colors.background },
  heroSection: {
    backgroundColor: Colors.backgroundDark,
    paddingVertical: 56,
    paddingHorizontal: Spacing.xxl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    ...Shadow.lg,
  },
  heroContent: { alignItems: 'center' },
  heroTitle: { 
    fontSize: 30, 
    fontWeight: FontWeight.extrabold, 
    color: Colors.text.inverse, 
    textAlign: 'center', 
    marginBottom: Spacing.md,
    letterSpacing: -0.8,
  },
  heroSubtitle: { 
    fontSize: FontSize.xl, 
    color: Colors.text.quaternary, 
    textAlign: 'center', 
    marginBottom: Spacing.xxl,
    lineHeight: 24,
  },
  buttonContainer: { width: '100%', gap: Spacing.md },
  primaryButton: { 
    backgroundColor: Colors.primary, 
    paddingVertical: Spacing.lg, 
    borderRadius: BorderRadius.xl, 
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButtonText: { 
    color: Colors.text.inverse, 
    fontSize: FontSize.xxl, 
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
  secondaryButton: { 
    backgroundColor: 'rgba(255, 255, 255, 0.1)', 
    paddingVertical: Spacing.lg, 
    borderRadius: BorderRadius.xl, 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderColor: 'rgba(255, 255, 255, 0.15)' 
  },
  secondaryButtonText: { 
    color: Colors.text.inverse, 
    fontSize: FontSize.xxl, 
    fontWeight: FontWeight.bold 
  },
  interviewerButton: { 
    backgroundColor: Colors.secondary, 
    paddingVertical: Spacing.lg, 
    borderRadius: BorderRadius.xl, 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  interviewerButtonText: { 
    color: Colors.text.inverse, 
    fontSize: FontSize.xl, 
    fontWeight: FontWeight.semibold 
  },
  welcomeContainer: { alignItems: 'center', gap: Spacing.md },
  welcomeText: { 
    fontSize: FontSize.xxxl, 
    color: Colors.text.inverse, 
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  featuresSection: { padding: Spacing.xxl, paddingTop: Spacing.xxxl },
  sectionTitle: { 
    fontSize: FontSize.title, 
    fontWeight: FontWeight.bold, 
    color: Colors.text.primary, 
    textAlign: 'center', 
    marginBottom: Spacing.xxl,
    letterSpacing: -0.5,
  },
  featureCard: { 
    backgroundColor: Colors.surface, 
    padding: Spacing.xxl, 
    borderRadius: BorderRadius.xxl, 
    marginBottom: Spacing.lg, 
    alignItems: 'center',
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  iconContainer: { 
    width: 72, 
    height: 72, 
    borderRadius: BorderRadius.xl, 
    backgroundColor: Colors.primaryBg, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: Spacing.md 
  },
  featureTitle: { 
    fontSize: FontSize.xxl, 
    fontWeight: FontWeight.bold, 
    color: Colors.text.primary, 
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  featureDescription: { 
    fontSize: FontSize.md, 
    color: Colors.text.tertiary, 
    textAlign: 'center',
    lineHeight: 22,
  },
  ctaSection: { 
    backgroundColor: Colors.backgroundDark, 
    padding: Spacing.xxxl, 
    alignItems: 'center',
    marginTop: Spacing.sm,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  ctaTitle: { 
    fontSize: FontSize.xxxl, 
    fontWeight: FontWeight.bold, 
    color: Colors.text.inverse, 
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  ctaSubtitle: { 
    fontSize: FontSize.lg, 
    color: Colors.text.quaternary, 
    marginBottom: Spacing.xxl,
    textAlign: 'center',
  },
  ctaButton: { 
    backgroundColor: Colors.primary, 
    paddingVertical: Spacing.lg, 
    paddingHorizontal: 40, 
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaButtonText: { 
    color: Colors.text.inverse, 
    fontSize: FontSize.xl, 
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
  footer: { padding: Spacing.xxl, alignItems: 'center', backgroundColor: Colors.background },
  footerText: { color: Colors.text.quaternary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
});

export default HomeScreen;
