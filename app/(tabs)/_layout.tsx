import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, SafeAreaView, Dimensions, Platform } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

export default function TabLayout() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [activeTab, setActiveTab] = useState('index');

  // Get real user data from global state
  // @ts-ignore
  const userData = global.user || { name: 'GUEST USER', initial: '?' };
  const user = { 
    name: userData.name.toUpperCase(), 
    initial: userData.name ? userData.name.charAt(0).toUpperCase() : '?' 
  };

  const navigateTo = (route: string) => {
    setActiveTab(route);
    setIsMenuOpen(false);
    // Navigate correctly based on expo-router structure
    if (route === 'index') {
      router.push('/(tabs)');
    } else {
      router.push(`/(tabs)/${route}`);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear session from storage
      await AsyncStorage.removeItem('user_session');
      await AsyncStorage.removeItem('user_token');
      
      // Clear global state
      // @ts-ignore
      global.user = null;
      
      setShowLogoutModal(false);
      setIsMenuOpen(false);
      router.replace('/login');
    } catch (e) {
      console.log("Logout error:", e);
      // Fallback redirect
      router.replace('/login');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      
      {/* Top Header */}
      <SafeAreaView style={styles.header}>
        <TouchableOpacity onPress={() => setIsMenuOpen(true)} style={styles.iconBtn}>
          <Ionicons name="menu" size={32} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user.name}</Text>
          <View style={styles.initialBadge}>
            <Text style={styles.initialText}>{user.initial}</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Main Content Area */}
      <View style={{ flex: 1 }}>
        <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="history" />
          <Tabs.Screen name="profile" />
          {/* Hide explore if it exists but is not used */}
          <Tabs.Screen name="explore" options={{ href: null }} />
        </Tabs>
      </View>

      {/* Sidebar / Hamburger Menu */}
      <Modal
        visible={isMenuOpen}
        transparent={true}
        animationType="none"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableOpacity 
          style={styles.drawerOverlay} 
          activeOpacity={1} 
          onPress={() => setIsMenuOpen(false)}
        >
          <View style={styles.drawerContainer}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerBrand}>VANTAMART</Text>
              <View style={styles.brandUnderline} />
            </View>

            <View style={styles.drawerContent}>
              <TouchableOpacity onPress={() => navigateTo('index')}>
                <View style={[styles.menuShadow, activeTab === 'index' && styles.menuShadowActive]}>
                  <View style={[styles.menuItem, activeTab === 'index' && styles.menuItemActive]}>
                    <Text style={[styles.menuText, activeTab === 'index' && styles.menuTextActive]}>CATALOG</Text>
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigateTo('history')}>
                <View style={[styles.menuShadow, activeTab === 'history' && styles.menuShadowActive]}>
                  <View style={[styles.menuItem, activeTab === 'history' && styles.menuItemActive]}>
                    <Text style={[styles.menuText, activeTab === 'history' && styles.menuTextActive]}>HISTORY</Text>
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigateTo('profile')}>
                <View style={[styles.menuShadow, activeTab === 'profile' && styles.menuShadowActive]}>
                  <View style={[styles.menuItem, activeTab === 'profile' && styles.menuItemActive]}>
                    <Text style={[styles.menuText, activeTab === 'profile' && styles.menuTextActive]}>PROFILE</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.logoutBtn} 
              onPress={() => setShowLogoutModal(true)}
            >
              <Text style={styles.logoutBtnText}>LOGOUT</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>READY TO{"\n"}LEAVE?</Text>
            <Text style={styles.modalBody}>Your session will end and you will need to login again.</Text>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.confirmBtn} 
                onPress={handleLogout}
              >
                <Text style={styles.confirmBtnText}>YES, LOGOUT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#000',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  iconBtn: {
    padding: 5,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  initialBadge: {
    width: 20,
    height: 20,
    backgroundColor: '#a855f7',
    borderWidth: 1,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '900',
  },
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  drawerContainer: {
    width: width * 0.75,
    height: '100%',
    backgroundColor: '#000',
    borderRightWidth: 4,
    borderRightColor: '#fff',
    padding: 30,
    paddingTop: 60,
  },
  drawerHeader: {
    marginBottom: 50,
  },
  drawerBrand: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
  },
  brandUnderline: {
    width: 60,
    height: 4,
    backgroundColor: '#a855f7',
    marginTop: 5,
  },
  drawerContent: {
    flex: 1,
    gap: 30,
  },
  menuShadow: {
    backgroundColor: 'transparent',
    height: 55,
  },
  menuShadowActive: {
    backgroundColor: '#a855f7',
  },
  menuItem: {
    height: 55,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: 20,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  menuItemActive: {
    backgroundColor: '#000',
    borderColor: '#fff',
    top: -4,
    left: -4,
  },
  menuText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
    opacity: 0.5,
  },
  menuTextActive: {
    opacity: 1,
  },
  logoutBtn: {
    borderWidth: 3,
    borderColor: '#a855f7',
    padding: 15,
    alignItems: 'center',
  },
  logoutBtnText: {
    color: '#a855f7',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 30,
    width: '100%',
    shadowColor: '#a855f7',
    shadowOffset: { width: 15, height: 15 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 10,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 40,
    fontWeight: '900',
    lineHeight: 40,
    marginBottom: 20,
    letterSpacing: -1,
  },
  modalBody: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 30,
    opacity: 0.8,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 15,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 14,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: '#a855f7',
    padding: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  confirmBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
  },
});
