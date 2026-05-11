import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../constants/Api';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [alamat, setAlamat] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [initial, setInitial] = useState('?');

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (!token) return;

      const response = await fetch(`${API_ENDPOINTS.login.replace('login', 'user')}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        const u = data.user;
        setName(u.name);
        setEmail(u.email);
        setRole(u.role);
        setAlamat(u.alamat || '');
        setTiktok(u.tiktok || '');
        setInitial(u.name ? u.name.charAt(0).toUpperCase() : '?');
        
        await AsyncStorage.setItem('user_session', JSON.stringify(u));
        // @ts-ignore
        global.user = u;
      }
    } catch (error) {
      console.log("Fetch profile error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUserProfile();
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchUserProfile();
  }, []);

  const handleSave = async () => {
    if (!name) {
      Alert.alert('ERROR', 'NAME IS REQUIRED');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('user_token');
      const response = await fetch(`${API_ENDPOINTS.login.replace('login', 'profile/update')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, alamat, tiktok })
      });

      const data = await response.json();
      if (data.success) {
        Alert.alert('SUCCESS', 'PROFILE UPDATED SUCCESSFULLY');
        // @ts-ignore
        global.user = data.user;
        await AsyncStorage.setItem('user_session', JSON.stringify(data.user));
        setInitial(data.user.name.charAt(0).toUpperCase());
        setIsEditing(false);
      } else {
        Alert.alert('FAILED', data.message || 'COULD NOT UPDATE PROFILE');
      }
    } catch (error) {
      Alert.alert('ERROR', 'CONNECTION FAILED');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'TERMINATE SESSION',
      'ARE YOU SURE YOU WANT TO LOGOUT?',
      [
        { text: 'CANCEL', style: 'cancel' },
        { 
          text: 'LOGOUT', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            // @ts-ignore
            global.user = null;
            router.replace('/login');
          }
        }
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#a855f7" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#a855f7" />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>MEMBER{"\n"}PROFILE</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.initialBadge}>
            <Text style={styles.initialText}>{initial}</Text>
          </View>
          <Text style={styles.userName}>{name.toUpperCase()}</Text>
          <Text style={styles.userEmail}>{email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{role.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>ACCOUNT DETAILS</Text>
          <View style={styles.underline} />

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>FULL NAME</Text>
              <TextInput 
                style={[styles.input, !isEditing && styles.inputLocked]}
                value={name}
                onChangeText={setName}
                placeholder="YOUR NAME"
                placeholderTextColor="#333"
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>SHIPPING ADDRESS</Text>
              <TextInput 
                style={[styles.input, !isEditing && styles.inputLocked, { height: 100, textAlignVertical: 'top' }]}
                value={alamat}
                onChangeText={setAlamat}
                placeholder="ENTER COMPLETE ADDRESS FOR DELIVERY"
                placeholderTextColor="#333"
                multiline
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TIKTOK ACCOUNT</Text>
              <TextInput 
                style={[styles.input, !isEditing && styles.inputLocked]}
                value={tiktok}
                onChangeText={setTiktok}
                placeholder="@USERNAME"
                placeholderTextColor="#333"
                autoCapitalize="none"
                editable={isEditing}
              />
            </View>

            {isEditing ? (
              <View style={styles.editActions}>
                <TouchableOpacity onPress={() => setIsEditing(false)} style={{ flex: 1 }}>
                  <View style={styles.cancelBtnShadow}>
                    <View style={styles.cancelBtn}>
                      <Text style={styles.cancelBtnText}>CANCEL</Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleSave} disabled={saving} style={{ flex: 1.5 }}>
                  <View style={styles.saveBtnShadow}>
                    <View style={[styles.saveBtn, saving && { opacity: 0.7 }]}>
                      {saving ? (
                        <ActivityIndicator color="#000" />
                      ) : (
                        <Text style={styles.saveBtnText}>SAVE</Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <View style={styles.largeEditBtnShadow}>
                  <View style={styles.largeEditBtn}>
                    <Text style={styles.largeEditBtnText}>EDIT PROFILE</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Logout Section */}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 20,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    color: '#fff',
    fontSize: 50,
    fontWeight: '900',
    lineHeight: 50,
    letterSpacing: -2,
    textTransform: 'uppercase',
  },
  profileCard: {
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 30,
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#fff',
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  initialBadge: {
    width: 100,
    height: 100,
    backgroundColor: '#a855f7',
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#fff',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  initialText: {
    color: '#000',
    fontSize: 40,
    fontWeight: '900',
  },
  userName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  userEmail: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 20,
  },
  roleBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  detailsCard: {
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 25,
    marginBottom: 30,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  underline: {
    width: '100%',
    height: 4,
    backgroundColor: '#fff',
    marginTop: 10,
    marginBottom: 30,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    opacity: 0.6,
  },
  input: {
    backgroundColor: '#000',
    borderWidth: 3,
    borderColor: '#fff',
    padding: 15,
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  inputLocked: {
    opacity: 0.3,
    backgroundColor: '#050505',
    borderColor: '#333',
  },
  largeEditBtnShadow: {
    backgroundColor: '#a855f7',
    marginTop: 10,
  },
  largeEditBtn: {
    backgroundColor: '#fff',
    padding: 18,
    borderWidth: 3,
    borderColor: '#000',
    alignItems: 'center',
    marginTop: -6,
    marginLeft: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  largeEditBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  editActions: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 10,
  },
  saveBtnShadow: {
    backgroundColor: '#fff',
  },
  saveBtn: {
    backgroundColor: '#a855f7',
    padding: 18,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    marginTop: -6,
    marginLeft: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  saveBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
  },
  cancelBtnShadow: {
    backgroundColor: '#a855f7',
  },
  cancelBtn: {
    backgroundColor: '#fff',
    padding: 18,
    borderWidth: 3,
    borderColor: '#000',
    alignItems: 'center',
    marginTop: -6,
    marginLeft: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  cancelBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
  },
  logoutBtnShadow: {
    backgroundColor: '#fff',
  },
  logoutBtn: {
    backgroundColor: '#ff4444',
    padding: 18,
    borderWidth: 3,
    borderColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -6,
    marginLeft: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  logoutBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
