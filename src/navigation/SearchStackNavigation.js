import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BookDetailsScreen from '../screens/search/BookDetailsScreen';
import SearchScreen from '../screens/search/SearchScreen';

const Stack =createNativeStackNavigator();

export default function SearchStackNavigation(){
    return(

        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="SearchScreen" component={SearchScreen} />
            <Stack.Screen name="BookDetailsScreen" component={BookDetailsScreen} />
        </Stack.Navigator>
    )
}