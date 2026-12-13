import { SafeAreaView,KeyboardAvoidingView,ScrollView,TextInput,StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../../constants/theme';
import { Feather } from '@expo/vector-icons';
import { useUser } from '../../context/UserContext';
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc,serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
export default function AccountCreationScreen({navigation}){
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { refreshUserData } = useUser();
  const handleAccountCreation = async () => {
    if (!email.trim() || !username.trim() || !password.trim()) {
      setError('Please fill in your email, username, and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setLoading(true);


    try {
      // 1. create account in firebase 
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const uid = userCredential.user.uid;
      // to get the month +year 
      memberSince: serverTimestamp(),
        
      // 2. save user profile & starting receipt stats in firestore
      await setDoc(doc(db, 'users', uid), {
        username: username.trim().toLowerCase(),
        displayName: username.trim(),
        email: email.trim().toLowerCase(),
        bio: '',
        memberSince:serverTimestamp(),
        favouriteGenre: '',
        currentlyReading: '---',
        stats: {
          booksRead: 0,
          tbr: 0,
          currentlyReading: 0,
          favourites: 0,
          pagesTurned: 0,
          dnf: 0,
        },
      });
    await refreshUserData(userCredential.user.uid);
      // 3. go directly into the main app once signed up
      navigation.replace('Main');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('That email is already registered.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    navigation.replace('Auth');
  };

    return(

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
      <View style={styles.loginCard}>

        <Text style={styles.authTitle}>Welcome!</Text>
        <Text style={styles.authDescription}>Start tracking your books and building your personal library.</Text>

        <View style={styles.inputBox}>
        <Feather name="mail" size={18} color="#51465C" />

        <TextInput style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) setError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
        ></TextInput>
        </View>
          <View style={styles.inputBox}>
        <Feather name="user" size={18} color="#51465C" />

        <TextInput style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              if (error) setError('');
            }}
            autoCapitalize="none"
        ></TextInput>
      </View>

      <View style={styles.inputBox}>
        <Feather name="lock" size={18} color="#51465C" />
        <TextInput style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (error) setError('');
            }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
        >

        </TextInput>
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

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <TouchableOpacity style={styles.authButton}  onPress={handleAccountCreation}>
          {loading ? (
        <ActivityIndicator color="#f011a2" />
        ) : (
          <Text style={styles.authButtonText}>CREATE ACCOUNT→</Text>
        )}
        </TouchableOpacity>
        <View style={styles.boxAuth}>
          <Text style={styles.footerText}>Already have an account? | </Text>
          <TouchableOpacity onPress={goToLogin}>
            <Text style={styles.createAccountText}>LOGIN</Text>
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
    )
}


const styles = StyleSheet.create({
  
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#edbcd2',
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
    header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#000000',
  },
    logo: {
    fontFamily: theme.fonts.bold,
    fontSize: 25,
    letterSpacing: 0.8,
    color: '#000000',
  },
  
  illustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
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
    backgroundColor: '#ebbed6',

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

  authDescription: {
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

  textInput: {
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

  
    background:{
    backgroundColor: '#D3A9C0',
    },
  container: {
    flex: 1,
    backgroundColor: '#D3A9C0',
    height:'100%',
        paddingTop: 100, 

  },

  authGreeting:{
    fontSize:20,
fontFamily:theme.fonts.bold,
  },

  authButton:{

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
  authButtonText:{
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: '#000000',
    letterSpacing: 2,
  },
  boxAuth: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    textAlign:'center',
    alignItems: 'center',
    justifyContent:'center',
  },
  footerText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  createAccountText: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    textDecorationLine: 'underline',

  },
  content: {
    flexGrow: 1,
    padding: 15,
  },
  errorText: {
    color: '#8B0000',
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    marginBottom: 15,
    textAlign: 'center',
  },
footer:{
    textAlign: 'center',
    fontSize: 18,
    color: '#000000',
    marginTop: 30,
    marginBottom: 10,
},
});