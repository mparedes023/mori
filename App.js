import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { View, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import MoriHeader from './src/components/MoriHeader';
import AccountCreationScreen from './src/screens/auth/AccountCreationScreen';
import AuthScreen from './src/screens/auth/AuthScreen';
import TabNavigator from './src/navigation/TabNavigator';
import BookDetailsScreen from './src/screens/search/BookDetailsScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import MysteryMatchQuizScreen from './src/screens/home/MysteryMatchQuizScreen';

import { Provider } from 'react-redux';
import store from './src/store/store';
import LibraryLoader from './src/components/LibraryLoader';

import { UserProvider } from './src/context/UserContext';

import {
  useFonts,
  RobotoMono_400Regular,
  RobotoMono_500Medium,
  RobotoMono_700Bold,
} from '@expo-google-fonts/roboto-mono';

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    RobotoMono_400Regular,
    RobotoMono_500Medium,
    RobotoMono_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <UserProvider>
          <LibraryLoader />

          <NavigationContainer>
            <SafeAreaView
              style={styles.safeArea}
              edges={['top', 'left', 'right']}
            >
              <StatusBar style="auto" />

              <View style={styles.headerWrapper}>
                <MoriHeader />
              </View>

              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Auth" component={AuthScreen} />
                <Stack.Screen name="Main" component={TabNavigator} />

                <Stack.Screen
                  name="AccountCreation"
                  component={AccountCreationScreen}
                />

                <Stack.Screen
                  name="BookDetails"
                  component={BookDetailsScreen}
                />

                <Stack.Screen
                  name="Home"
                  component={HomeScreen}
                />

                <Stack.Screen
                  name="MysteryMatchQuizScreen"
                  component={MysteryMatchQuizScreen}
                />
              </Stack.Navigator>

            </SafeAreaView>
          </NavigationContainer>
        </UserProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F2E7',
  },

  headerWrapper: {
    width: '100%',
    paddingTop: 10,
    backgroundColor: '#F5F2E7',
  },
});