import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const HelpScreen: React.FC = () => {
  const handleContactSupport = () => {
    Linking.openURL('mailto:support@jobhub.com?subject=Support Request');
  };

  const handleFAQ = () => {
    Alert.alert(
      'Frequently Asked Questions',
      '1. How do I apply for a job?\n\nBrowse jobs and tap "Apply Now" on any job listing.\n\n2. How do I edit my profile?\n\nGo to Profile > Edit Profile.\n\n3. How do I post a job?\n\nEmployers can post jobs from Profile > Post a Job.\n\n4. How do I check my applications?\n\nGo to Profile > My Applications.',
      [{ text: 'OK' }]
    );
  };

  const faqItems = [
    { icon: 'help-circle-outline', title: 'FAQ', description: 'Common questions and answers', onPress: handleFAQ },
    { icon: 'mail-outline', title: 'Contact Support', description: 'Email our support team', onPress: handleContactSupport },
    { icon: 'chatbubble-ellipses-outline', title: 'Live Chat', description: 'Chat with us in real-time', onPress: () => Alert.alert('Live Chat', 'Live chat feature coming soon!') },
    { icon: 'document-text-outline', title: 'User Guide', description: 'Learn how to use the app', onPress: () => Alert.alert('User Guide', 'Visit our website for the complete user guide.') },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="help-circle" size={48} color="#4f46e5" />
        </View>
        <Text style={styles.title}>How can we help?</Text>
        <Text style={styles.subtitle}>Choose a topic below to get started</Text>
      </View>

      <View style={styles.section}>
        {faqItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress}>
            <View style={styles.iconWrapper}>
              <Ionicons name={item.icon as any} size={24} color="#4f46e5" />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>Contact Information</Text>
        <View style={styles.infoItem}>
          <Ionicons name="mail-outline" size={20} color="#4f46e5" />
          <Text style={styles.infoText}>support@jobhub.com</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="call-outline" size={20} color="#4f46e5" />
          <Text style={styles.infoText}>+1 (555) 123-4567</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={20} color="#4f46e5" />
          <Text style={styles.infoText}>Mon - Fri, 9am - 6pm EST</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { backgroundColor: '#4f46e5', padding: 32, alignItems: 'center' },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#3730a3', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#a5b4fc' },
  section: { backgroundColor: 'white', marginTop: 16, paddingHorizontal: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  iconWrapper: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuContent: { flex: 1 },
  menuTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 2 },
  menuDescription: { fontSize: 14, color: '#6b7280' },
  infoSection: { backgroundColor: 'white', marginTop: 16, margin: 16, padding: 20, borderRadius: 12 },
  infoTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 16 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  infoText: { fontSize: 14, color: '#4b5563' },
});

export default HelpScreen;
