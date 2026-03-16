import React, { useEffect, useRef, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet, BackHandler, Text } from 'react-native';
import { NavigationContainer, NavigationContainerRef, CommonActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth, setGlobalNavigationRef } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import JobsScreen from '../screens/JobsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import PostJobScreen from '../screens/PostJobScreen';
import SettingsScreen from '../screens/SettingsScreen';
import HelpScreen from '../screens/HelpScreen';
import MyPostedJobsScreen from '../screens/MyPostedJobsScreen';
import ViewApplicationsScreen from '../screens/ViewApplicationsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import InterviewerApplicationsScreen from '../screens/InterviewerApplicationsScreen';
import InterviewerLoginScreen from '../screens/InterviewerLoginScreen';
import InterviewerRegisterScreen from '../screens/InterviewerRegisterScreen';
import InterviewerDashboardScreen from '../screens/InterviewerDashboardScreen';
import JobDetailsScreen from '../screens/JobDetailsScreen';
import AppliedJobsScreen from '../screens/AppliedJobsScreen';
import { Colors, Shadow } from '../theme';

export type RootStackParamList = {
  Main: undefined;
  Login: undefined;
  Register: undefined;
  InterviewerLogin: undefined;
  InterviewerRegister: undefined;
  JobDetails: { jobId: string };
  AppliedJobs: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  PostJob: undefined;
  Settings: undefined;
  Help: undefined;
  InterviewerDashboard: undefined;
  InterviewerTabs: undefined;
  MyPostedJobs: undefined;
  ViewApplications: { jobId: string };
  Notifications: undefined;
  InterviewerApplications: undefined;
};

export type TabParamList = {
  Home: undefined;
  Jobs: undefined;
  Profile: undefined;
};

export type InterviewerTabParamList = {
  InterviewerHome: undefined;
  InterviewerApps: undefined;
  InterviewerNotifications: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();
const InterviewerTab = createBottomTabNavigator<InterviewerTabParamList>();

const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Jobs') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.tab.active,
        tabBarInactiveTintColor: Colors.tab.inactive,
        headerStyle: { 
          backgroundColor: Colors.backgroundDark,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 4,
        },
        headerTintColor: Colors.text.inverse,
        headerTitleStyle: { fontWeight: '600', fontSize: 18, letterSpacing: -0.3 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: Colors.tab.background,
          borderTopWidth: 1,
          borderTopColor: Colors.tab.border,
          paddingTop: 8,
          paddingBottom: 8,
          height: 68,
          ...Shadow.lg,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', headerShown: false }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobsScreen}
        options={{ title: 'Find Jobs' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const InterviewerTabNavigator: React.FC = () => {
  return (
    <InterviewerTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'InterviewerHome') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'InterviewerApps') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'InterviewerNotifications') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.tab.inactive,
        headerStyle: { 
          backgroundColor: Colors.backgroundDark,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 4,
        },
        headerTintColor: Colors.text.inverse,
        headerTitleStyle: { fontWeight: '600', fontSize: 18, letterSpacing: -0.3 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: Colors.tab.background,
          borderTopWidth: 1,
          borderTopColor: Colors.tab.border,
          paddingTop: 8,
          paddingBottom: 8,
          height: 68,
          ...Shadow.lg,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      })}
    >
      <InterviewerTab.Screen
        name="InterviewerHome"
        component={InterviewerDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <InterviewerTab.Screen
        name="InterviewerApps"
        component={InterviewerApplicationsScreen}
        options={{ title: 'Applications' }}
      />
      <InterviewerTab.Screen
        name="InterviewerNotifications"
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
    </InterviewerTab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { isAuthenticated, loading: authLoading, isInterviewer } = useAuth();
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    if (navigationRef.current) {
      setGlobalNavigationRef(navigationRef.current);
    }
    return () => {
      setGlobalNavigationRef(null as any);
    };
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!isAuthenticated && !isInterviewer) {
        BackHandler.exitApp();
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [isAuthenticated, isInterviewer]);

  const screenOptions = useCallback((headerColor: string) => ({
    headerStyle: { backgroundColor: headerColor },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: '600' as const },
    headerBackTitleVisible: false,
  }), []);

  const mainScreenOptions = screenOptions(Colors.primary);
  const interviewerScreenOptions = screenOptions(Colors.secondaryDark);

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={mainScreenOptions}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="InterviewerLogin"
              component={InterviewerLoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="InterviewerRegister"
              component={InterviewerRegisterScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Main"
              component={TabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="JobDetails"
              component={JobDetailsScreen}
              options={{ title: 'Job Details' }}
            />
          </>
        ) : isInterviewer ? (
          <>
            <Stack.Screen
              name="InterviewerDashboard"
              component={InterviewerTabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="JobDetails"
              component={JobDetailsScreen}
              options={{ title: 'Job Details' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: 'Notifications' }}
            />
            <Stack.Screen
              name="InterviewerApplications"
              component={InterviewerApplicationsScreen}
              options={{ title: 'Assigned Applications' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Main"
              component={TabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="JobDetails"
              component={JobDetailsScreen}
              options={{ title: 'Job Details' }}
            />
            <Stack.Screen
              name="AppliedJobs"
              component={AppliedJobsScreen}
              options={{ title: 'My Applications' }}
            />
            <Stack.Screen
              name="EditProfile"
              component={EditProfileScreen}
              options={{ title: 'Edit Profile' }}
            />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePasswordScreen}
              options={{ title: 'Change Password' }}
            />
            <Stack.Screen
              name="PostJob"
              component={PostJobScreen}
              options={{ title: 'Post a Job' }}
            />
            <Stack.Screen
              name="MyPostedJobs"
              component={MyPostedJobsScreen}
              options={{ title: 'My Posted Jobs' }}
            />
            <Stack.Screen
              name="ViewApplications"
              component={ViewApplicationsScreen}
              options={{ title: 'Applications' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: 'Notifications' }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
            <Stack.Screen
              name="Help"
              component={HelpScreen}
              options={{ title: 'Help & Support' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.text.tertiary,
  },
});

export default AppNavigator;
