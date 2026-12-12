import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MysteryMatchScreen from '../screens/home/MysteryMatchScreen';
import MysteryMatchQuizScreen from '../screens/home/MysteryMatchQuizScreen';

const Stack = createNativeStackNavigator();

export default function MysteryStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MysteryMatchScreen" component={MysteryMatchScreen} />
      <Stack.Screen name="MysteryMatchQuizScreen" component={MysteryMatchQuizScreen} />
    </Stack.Navigator>
  );
}