import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Alert,
  Image,
  Dimensions
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing,
  FadeIn,
  FadeOut
} from 'react-native-reanimated';
import { API_ENDPOINTS } from '../constants/Api';

const { width, height } = Dimensions.get('window');

const BG_IMAGES = [
  'https://i.pinimg.com/736x/b3/4a/d4/b34ad4fd5bcbced41d7f340c539cd4d7.jpg',
  'https://i.pinimg.com/736x/36/bc/97/36bc9749dbd62a2aae7c766ff3f3b893.jpg',
  'https://i.pinimg.com/736x/da/68/6d/da686def018aa9dc373e39b40ac0d601.jpg',
  'https://i.pinimg.com/736x/cd/4a/7a/cd4a7a685ae90b1440a21905d8380599.jpg',
  'https://i.pinimg.com/736x/cf/6c/2e/cf6c2e8361a72541dd0f41eb7323125b.jpg'
];

function ScrollingRow({ reverse = false }: { reverse?: boolean }) {
  const translateX = useSharedValue(reverse ? -width : 0);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(reverse ? 0 : -width, {
        duration: 35000 + Math.random() * 5000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View style={[styles.scrollRow, animatedStyle]}>
      {[...BG_IMAGES, ...BG_IMAGES, ...BG_IMAGES].map((img, i) => (
        <Image key={i} source={{ uri: img }} style={styles.bgCard} />
      ))}
    </Animated.View>
  );
}

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('VANTA', 'ALL FIELDS REQUIRED');
      return;
    }

    setLoading(true);
    console.log("Registering to:", API_ENDPOINTS.register);
    
    try {
      const response = await fetch(API_ENDPOINTS.register, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Accept': 'application/json' 
        },
        body: JSON.stringify({ name, email, password }),
      });

      console.log("Response Status:", response.status);
      const data = await response.json();
      console.log("Response Data:", JSON.stringify(data));

      if (response.ok && data.success) {
        console.log("Success! Showing splash...");
        setShowSplash(true);
        setTimeout(() => {
          setShowSplash(false);
          router.replace('/login');
        }, 3000);
      } else {
        // Handle Laravel validation errors (usually in data.errors)
        let errorMessage = data.message || 'REGISTRATION FAILED';
        
        if (data.errors) {
          // Flatten all validation error messages into one string
          errorMessage = Object.values(data.errors).flat().join('\n');
        }
        
        Alert.alert('REGISTRATION ERROR', errorMessage.toUpperCase());
      }
    } catch (error: any) {
      console.log("Registration Error:", error.message);
      Alert.alert('CONNECTION ERROR', 'COULD NOT REACH THE DARKNESS. CHECK YOUR INTERNET.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Background Scroller */}
      <View style={styles.bgWrapper}>
        <ScrollingRow />
        <ScrollingRow reverse />
        <ScrollingRow />
        <ScrollingRow reverse />
        <ScrollingRow />
      </View>

      <View style={styles.overlay} />

      {showSplash && (
        <Animated.View 
          entering={FadeIn.duration(500)} 
          exiting={FadeOut.duration(500)}
          style={styles.splashOverlay}
        >
          <Text style={styles.splashText}>THERE'S NO{"\n"}COMING BACK</Text>
        </Animated.View>
      )}

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.loginCard}>
              <Text style={styles.vantaLabel}>VANTA</Text>
              <Text style={styles.title}>NEW ACCOUNT</Text>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>FULL NAME</Text>
                  <TextInput 
                    style={styles.input}
                    placeholderTextColor="#444"
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>EMAIL</Text>
                  <TextInput 
                    style={styles.input}
                    placeholderTextColor="#444"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>PASSWORD</Text>
                  <TextInput 
                    style={styles.input}
                    placeholderTextColor="#444"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>

                <TouchableOpacity 
                  style={[styles.button, loading && { opacity: 0.7 }]}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <Text style={styles.buttonText}>{loading ? 'INITIATING...' : 'BECOME A MEMBER'}</Text>
                </TouchableOpacity>

                <Link href="/login" asChild>
                  <TouchableOpacity style={styles.footerLink}>
                    <Text style={styles.footerLinkText}>ALREADY A MEMBER? LOGIN HERE</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
    transform: [{ rotate: '-5deg' }, { scale: 1.5 }],
    gap: 15,
  },
  scrollRow: {
    flexDirection: 'row',
    gap: 15,
  },
  bgCard: {
    width: 200,
    height: 120,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#111',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashText: {
    color: '#fff',
    fontSize: 50,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -2,
    lineHeight: 50,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 25,
    justifyContent: 'center',
  },
  loginCard: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 30,
    paddingTop: 40,
    shadowColor: '#a855f7',
    shadowOffset: { width: 12, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  vantaLabel: {
    position: 'absolute',
    top: -10,
    right: -10,
    fontSize: 60,
    fontWeight: '900',
    color: '#a855f7',
    opacity: 0.1,
  },
  title: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 40,
    marginBottom: 35,
    letterSpacing: -1,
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
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#111',
    borderWidth: 3,
    borderColor: '#fff',
    padding: 15,
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#a855f7',
    padding: 18,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#fff',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footerLink: {
    marginTop: 15,
    alignItems: 'center',
  },
  footerLinkText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
