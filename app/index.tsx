import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence, 
  runOnJS,
  withDelay
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const SEQUENCES = [
  {
    text: "Welcome to the darkest place of internet",
    highlight: null
  },
  {
    text: "The 'Transplant Tourism': Wealthy patients often travel to unregulated clinics in parts of Asia, Eastern Europe, or Africa...",
    highlight: "To receive these organs in clandestine surgeries."
  },
  {
    text: "It is estimated that over 50 million people globally are trapped in 'Modern Slavery.'",
    highlight: "Online markets facilitate this by acting as recruitment hubs for human trafficking."
  }
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [checking, setChecking] = useState(true);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await AsyncStorage.getItem('user_session');
        if (session) {
          // @ts-ignore
          global.user = JSON.parse(session);
          router.replace('/(tabs)');
          return; // Exit early if logged in
        }
      } catch (e) {
        console.log("Session check error:", e);
      } finally {
        setChecking(false);
      }
    };
    
    checkSession();
  }, []);

  const startSequence = (index: number) => {
    if (index >= SEQUENCES.length) {
      router.replace('/register');
      return;
    }

    opacity.value = withSequence(
      withTiming(1, { duration: 1500 }), // Fade In
      withDelay(4000, withTiming(0, { duration: 1500 }, (finished) => { // Fade Out (longer delay for reading)
        if (finished) {
          runOnJS(nextStep)(index + 1);
        }
      }))
    );
  };

  const nextStep = (nextIndex: number) => {
    if (nextIndex < SEQUENCES.length) {
      setCurrentIndex(nextIndex);
      startSequence(nextIndex);
    } else {
      router.replace('/register');
    }
  };

  useEffect(() => {
    if (!checking) {
      startSequence(0);
    }
  }, [checking]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const current = SEQUENCES[currentIndex];

  if (checking) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Animated.View style={[styles.textContainer, animatedStyle]}>
          <Text style={[
            styles.mainText, 
            currentIndex === 0 ? styles.welcomeStyle : styles.factStyle
          ]}>
            {current.text.toUpperCase()}
            {current.highlight && (
              <Text style={styles.highlightText}>
                {"\n\n"}{current.highlight.toUpperCase()}
              </Text>
            )}
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    width: '100%',
  },
  mainText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  highlightText: {
    color: '#a855f7',
  },
  welcomeStyle: {
    fontSize: 26,
    letterSpacing: 2,
    lineHeight: 38,
  },
  factStyle: {
    fontSize: 18,
    lineHeight: 28,
    borderLeftWidth: 4,
    borderLeftColor: '#a855f7',
    paddingLeft: 20,
    textAlign: 'left',
  }
});
