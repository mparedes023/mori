import {
  TextInput,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../constants/theme';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../config/firebase';

export default function AuthScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Login using Firebase
  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigation.replace('Main');

    } catch (err) {
      if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setError('Invalid email or password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* MORI header */}
          <View style={styles.header}>
            <Text style={styles.logo}>MORI</Text>
            <Text style={styles.logo}>☆★☆</Text>
          </View>

          {/* Book decoration */}
          <View style={styles.illustration}>
            <Text style={styles.star}>✧</Text>

            <Feather
              name="book-open"
              size={76}
              color="#2B2B2B"
            />

            <Text style={styles.star}>✦</Text>
          </View>

          <Text style={styles.tagline}>
            YOUR NEXT CHAPTER AWAITS.
          </Text>

          {/* Login card */}
          <View style={styles.loginCard}>

            <Text style={styles.authTitle}>
              Welcome back!
            </Text>

            <Text style={styles.description}>
              Log in to your little literary world.
            </Text>

            {/* Email */}
            <Text style={styles.label}>EMAIL ADDRESS</Text>

            <View style={styles.inputBox}>
              <Feather name="mail" size={18} color="#51465C" />

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#756487"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>PASSWORD</Text>

            <View style={styles.inputBox}>
              <Feather name="lock" size={18} color="#51465C" />

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#756487"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                <Feather
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={18}
                  color="#51465C"
                />
              </TouchableOpacity>
            </View>

            {/* Error message */}
            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}

            {/* Login button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleSignIn}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text style={styles.buttonText}>LOGIN →</Text>
              )}
            </TouchableOpacity>

            {/* Create account */}
            <View style={styles.accountRow}>
              <Text style={styles.smallText}>New to MORI?</Text>

              <TouchableOpacity
                onPress={() => navigation.replace('AccountCreation')}
                disabled={loading}
              >
                <Text style={styles.accountLink}>
                  Create account
                </Text>
              </TouchableOpacity>
            </View>

          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            ✧ ───── ✦ ───── ✧
          </Text>

          <Text style={styles.tagline}>
            One more chapter.
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#C4AADC',
  },

  content: {
    flexGrow: 1,
    padding: 24,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#000000',
    paddingVertical: 10,
  },

  logo: {
    fontFamily: theme.fonts.bold,
    fontSize: 25,
    letterSpacing: 3,
    color: '#000000',
  },

  illustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 15,
    gap: 20,
  },

  star: {
    fontSize: 25,
    color: '#000000',
  },

  tagline: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: '#51465C',
    textAlign: 'center',
    marginBottom: 25,
  },

  loginCard: {
    backgroundColor: '#D8C2EC',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#B39ACB',
    shadowColor: '#9C80B5',
    shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.8,
    shadowRadius: 0,
    elevation: 4,
  },

  authTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 27,
    color: '#000000',
    marginBottom: 8,
  },

  description: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#51465C',
    marginBottom: 25,
  },

  label: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: '#000000',
    marginBottom: 8,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E4D0FF',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#C4AADC',
    paddingHorizontal: 12,
    minHeight: 50,
    marginBottom: 20,
    gap: 10,
  },

  input: {
    flex: 1,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: '#000000',
    paddingVertical: 12,
  },

  button: {
    backgroundColor: '#FFF7C9',
    borderRadius: 9,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2B2B2B',
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },

  buttonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: '#000000',
    letterSpacing: 2,
  },

  error: {
    fontFamily: theme.fonts.regular,
    color: '#8B0000',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 15,
  },

  accountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 25,
  },

  smallText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#51465C',
  },

  accountLink: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: '#000000',
    textDecorationLine: 'underline',
  },

  footer: {
    textAlign: 'center',
    fontSize: 18,
    color: '#000000',
    marginTop: 30,
    marginBottom: 10,
  },
});