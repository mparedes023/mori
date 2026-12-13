import {
  ScrollView,
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { theme } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../../context/UserContext';
import { useSelector } from 'react-redux';

import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { Feather } from '@expo/vector-icons';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { userData, loading } = useUser();
  const books = useSelector(state => state.books.books);

  // Calculate library statistics
  const booksRead = books.filter(
    book => book.status === 'Already Read'
  ).length;

  const booksToRead = books.filter(
    book => book.status === 'To Be Read'
  ).length;

  const currentlyReading = books.filter(
    book => book.status === 'Currently Reading'
  ).length;

  const favourites = books.filter(
    book => book.isFavorite === true
  ).length;

  const pagesTurned = books.reduce(
    (total, book) => total + (Number(book.currentPage) || 0),
    0
  );

  const couldNotFinish = books.filter(
    book => book.status === 'Did Not Finish'
  ).length;

  // Calculate books completed this year
  const currentYear = new Date().getFullYear();

  const booksReadThisYear = books.filter(
    book =>
      book.status === 'Already Read' &&
      book.completedDate &&
      new Date(book.completedDate).getFullYear() === currentYear
  ).length;

  // Calculate annual reading goal progress
  const readingGoal = Number(userData?.readingGoal) || 0;

  const goalProgress = readingGoal > 0
    ? Math.min(booksReadThisYear / readingGoal, 1)
    : 0;

  const progressPercentage = Math.round(goalProgress * 100);

  const booksRemaining = Math.max(
    readingGoal - booksReadThisYear,
    0
  );

  if (loading) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);

              navigation.getParent()?.getParent()?.reset({
                index: 0,
                routes: [{ name: 'Auth' }],
              });
            } catch (error) {
              Alert.alert('Error', 'Unable to log out. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.editProfileButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('EditProfileScreen')}
        >
          <Text style={styles.editProfileText}>
            EDIT PROFILE
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.userBox}>
        <Image
          source={
            userData?.photoURL
              ? { uri: userData.photoURL }
              : require('../../../assets/melody.jpg')
          }
          style={styles.userImage}
        />

        <Text style={styles.username}>
          {userData?.name || 'Your Name'}
        </Text>

        <Text style={styles.description}>
          {userData?.bio ||
            'Tell the community a little about yourself! Share your interests, what you’re reading, or your favorite book. Tap "Edit Profile" to make this space yours.'}
        </Text>

        <Text style={styles.stars}>☆★☆</Text>
      </View>

      {/* Reading receipt portion */}
      <View style={styles.solidLine}>
        <Text style={styles.receiptHeaderTitle}>
          MORI ARCHIVE DEPARTMENT
        </Text>

        <Text style={styles.usernameReceipt}>
          @{userData?.username ||
            userData?.name?.replace(/\s+/g, '').toUpperCase() ||
            'USERNAME'}
        </Text>
        <Text style={styles.receiptSubHeader}>
          MEMBER SINCE: {
            userData?.memberSince?.toDate
              ? userData.memberSince.toDate().toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              }).toUpperCase()
              : 'LOADING...'
          }
        </Text>

        <View style={styles.dashedLine} />

        <View style={styles.contentContainer}>
          <Text style={styles.itemTitle}>ITEM</Text>
          <Text style={styles.totalTitle}>TOTAL</Text>
        </View>

        <View style={styles.dashedLine} />

        <View style={styles.receiptBox}>
          <View>
            <Text style={styles.bookCategoryTitle}>
              BOOKS READ
            </Text>

            <Text style={styles.bookCategoryTitle}>
              TO BE READ (TBR)
            </Text>

            <Text style={styles.bookCategoryTitle}>
              CURRENTLY READING
            </Text>

            <Text style={styles.bookCategoryTitle}>
              FAVOURITES
            </Text>

            <Text style={styles.bookCategoryTitle}>
              PAGES TURNED
            </Text>

            <Text style={styles.bookCategoryTitle}>
              COULD NOT FINISH
            </Text>
          </View>

          <View>
            <Text style={styles.readingStatNumber}>
              {booksRead}
            </Text>

            <Text style={styles.readingStatNumber}>
              {booksToRead}
            </Text>

            <Text style={styles.readingStatNumber}>
              {currentlyReading}
            </Text>

            <Text style={styles.readingStatNumber}>
              {favourites}
            </Text>

            <Text style={styles.readingStatNumber}>
              {pagesTurned}
            </Text>

            <Text style={styles.readingStatNumber}>
              {couldNotFinish}
            </Text>
          </View>
        </View>

        <View style={styles.dashedLine} />

        <Text style={styles.genre}>
          FAVOURITE GENRE: {
            userData?.favouriteGenre?.toUpperCase() || '---'
          }
        </Text>

        <Text style={styles.currentRead}>
          FAVOURITE BOOK: {
            userData?.favouriteBook?.toUpperCase() || '---'
          }
        </Text>

        <View style={styles.dashedLine} />

        {/* Annual reading goal */}
        <View style={styles.readingGoalContainer}>
          <Text style={styles.readingGoalTitle}>
            MY {currentYear} READING GOAL
          </Text>

          <Text style={styles.readingGoalNumber}>
            {booksReadThisYear} / {readingGoal || '---'} BOOKS
          </Text>

          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercentage}%` },
              ]}
            />
          </View>

          <View style={styles.progressTextContainer}>
            <Text style={styles.progressPercentage}>
              {progressPercentage}% COMPLETED
            </Text>

            <Text style={styles.booksRemaining}>
              {readingGoal > 0
                ? booksRemaining === 0
                  ? 'GOAL COMPLETED!'
                  : `${booksRemaining} BOOKS TO GO`
                : 'SET A READING GOAL'}
            </Text>
          </View>
        </View>

        <View style={styles.dashedLine} />

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={18} color="#572D35" />

          <Text style={styles.logoutText}>LOGOUT</Text>
        </TouchableOpacity>

        <View style={styles.viewContainer}>
          <TouchableOpacity
            style={styles.viewLibrariesButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.viewLibrariesText}>
              VIEW MY LIBRARIES →
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.profile.background,
  },

  readingGoalContainer: {
    paddingHorizontal: 15,
    paddingVertical: 15,
  },

  readingGoalTitle: {
    fontSize: 18,
    fontFamily: theme.fonts.bold,
    textAlign: 'center',
    marginBottom: 10,
  },

  readingGoalNumber: {
    fontSize: 22,
    fontFamily: theme.fonts.bold,
    textAlign: 'center',
    marginBottom: 15,
  },

  progressBarBackground: {
    height: 18,
    width: '100%',
    backgroundColor: 'rgba(182, 188, 194, 0.8)',
    borderWidth: 1,
    borderColor: 'black',
    overflow: 'hidden',
  },

  progressBarFill: {
    height: '100%',
    backgroundColor: '#d683c7',
  },

  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  progressPercentage: {
    fontSize: 13,
    fontFamily: theme.fonts.bold,
  },

  booksRemaining: {
    fontSize: 13,
    fontFamily: theme.fonts.regular,
  },

  viewContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 15,
    paddingBottom: 15,
  },

  viewLibrariesButton: {
    paddingVertical: 10,
  },

  viewLibrariesText: {
    fontFamily: theme.fonts.bold,
    fontSize: 19,
    textDecorationLine: 'underline',
  },

  genre: {
    paddingLeft: 15,
    paddingTop: 15,
  },

  currentRead: {
    paddingLeft: 15,
    paddingVertical: 15,
  },

  receiptBox: {
    display: 'flex',
    backgroundColor: 'rgba(198, 202, 207, 0.39)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },

  bookCategoryTitle: {
    fontSize: 19,
    lineHeight: 45,
    fontFamily: theme.fonts.bold,
  },

  readingStatNumber: {
    fontSize: 23,
    lineHeight: 45,
    textAlign: 'right',
    fontFamily: theme.fonts.bold,
  },

  contentContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },

  itemTitle: {
    fontFamily: theme.fonts.regular,
  },

  totalTitle: {
    fontFamily: theme.fonts.regular,
  },

  dashedLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderStyle: 'dashed',
    width: '100%',
    marginVertical: 12,
  },

  solidLine: {
    marginTop: 50,
    borderStyle: 'solid',
    borderColor: 'black',
    borderWidth: 1,
    paddingTop: 50,
    paddingHorizontal: 5,
    backgroundColor: 'rgba(220, 224, 228, 0.39)',
  },

  receiptHeaderTitle: {
    textAlign: 'center',
    fontSize: 18,
    fontFamily: theme.fonts.bold,
  },

  usernameReceipt: {
    textAlign: 'center',
    fontFamily: theme.fonts.regular,
    marginTop: 5,
  },

  receiptSubHeader: {
    textAlign: 'center',
    fontFamily: theme.fonts.regular,
    marginTop: 5,
  },

  container: {
    backgroundColor: theme.profile.background,
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 120,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },

  editProfileButton: {
    justifyContent: 'flex-end',
  },

  editProfileText: {
    justifyContent: 'flex-end',
  },

  userBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  userImage: {
    width: 150,
    height: 150,
    borderRadius: 50,
    marginTop: 50,
    marginBottom: 5,
    borderStyle: 'solid',
    borderWidth: 2,
    borderColor: 'black',
  },

  username: {
    textTransform: 'uppercase',
    fontSize: 24,
    fontFamily: theme.fonts.bold,
    marginBottom: 5,
  },

  description: {
    textAlign: 'center',
    fontFamily: theme.fonts.regular,
  },

  stars: {
    marginTop: 10,
  },

  logoutButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#EAD6D9',
  borderWidth: 1,
  borderColor: '#572D35',
  borderRadius: 10,
  paddingVertical: 14,
  marginHorizontal: 20,
  marginTop: 25,
  marginBottom: 25,
  gap: 10,
},

logoutText: {
  fontFamily: theme.fonts.bold,
  fontSize: 14,
  color: '#572D35',
  letterSpacing: 2,
},
});