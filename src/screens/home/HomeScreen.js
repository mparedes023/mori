import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import ShelfCard from '../../components/ShelfCard';
import { theme } from '../../constants/theme';

import { useSelector } from 'react-redux';
import { useUser } from '../../context/UserContext';

// Shelf illustrations //
const shelfImages = {
  all: require('../../../assets/shelves/mori_allBooks.png'),
  tbr: require('../../../assets/shelves/mori_toBeRead.png'),
  current: require('../../../assets/shelves/mori_currentlyReading.png'),
  read: require('../../../assets/shelves/mori_read.png'),
  favorites: require('../../../assets/shelves/mori_favorites.png'),
  unfinished: require('../../../assets/shelves/mori_didNotFinish.png'),
};

// Greeting based on the phone's local time //
function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return { message: 'Good Morning', emoji: '☀️' };
  } else if (hour >= 12 && hour < 17) {
    return { message: 'Good Afternoon', emoji: '🌤️' };
  } else if (hour >= 17 && hour < 21) {
    return { message: 'Good Evening', emoji: '🌆' };
  } else {
    return { message: 'Good Night', emoji: '🌙' };
  }
}

export default function HomeScreen({ navigation }) {
  const { user, userData } = useUser();

  const books = useSelector(state => state.books.books);
  const loading = useSelector(state => state.books.loading);
  const error = useSelector(state => state.books.error);

  const [greeting, setGreeting] = useState(getGreeting());

  // Refresh greeting when returning to Home //
  useFocusEffect(
    useCallback(() => {
      setGreeting(getGreeting());
    }, [])
  );

  // User information //
  const userName =
    userData?.firstName ||
    userData?.displayName?.split(' ')[0] ||
    userData?.username ||
    'Reader';

  const yearlyGoal = Number(userData?.readingGoal) || 0;
  const currentYear = new Date().getFullYear();

  // Organize books into shelves //
  const tbrBooks = books.filter(
    book => book.status === 'To Be Read'
  );

  const currentBooks = books.filter(
    book => book.status === 'Currently Reading'
  );

  const readBooks = books.filter(
    book => book.status === 'Already Read'
  );

  const favoriteBooks = books.filter(
    book => book.isFavorite === true
  );

  const unfinishedBooks = books.filter(
    book => book.status === 'Did Not Finish'
  );

  // Reading goal progress //
  const booksReadThisYear = readBooks.filter(book => {
    if (!book.completedDate) return false;

    return new Date(book.completedDate).getFullYear() === currentYear;
  }).length;

  const goalProgress = yearlyGoal > 0
    ? Math.min((booksReadThisYear / yearlyGoal) * 100, 100)
    : 0;

  // Continue Reading //
  const currentBook = currentBooks[0];

  const currentPage = Number(currentBook?.currentPage) || 0;
  const totalPages = Number(currentBook?.pageCount) || 0;

  const bookProgress = totalPages > 0
    ? Math.min((currentPage / totalPages) * 100, 100)
    : 0;

  // Shelf information //
  const shelves = [
    {
      title: 'All Books',
      count: books.length,
      color: theme.shelves.all.banner,
      icon: 'book-open',
      type: 'all',
      image: shelfImages.all,
    },
    {
      title: 'To Be Read',
      count: tbrBooks.length,
      color: theme.shelves.tbr.banner,
      icon: 'bookmark',
      type: 'tbr',
      image: shelfImages.tbr,
    },
    {
      title: 'Currently Reading',
      count: currentBooks.length,
      color: theme.shelves.current.banner,
      icon: 'book-open',
      type: 'current',
      image: shelfImages.current,
    },
    {
      title: 'Read',
      count: readBooks.length,
      color: theme.shelves.read.banner,
      icon: 'check-circle',
      type: 'read',
      image: shelfImages.read,
    },
    {
      title: 'Favorites',
      count: favoriteBooks.length,
      color: theme.shelves.favorites.banner,
      icon: 'star',
      type: 'favorites',
      image: shelfImages.favorites,
    },
    {
      title: 'Did Not Finish',
      count: unfinishedBooks.length,
      color: theme.shelves.unfinished.banner,
      icon: 'x-circle',
      type: 'unfinished',
      image: shelfImages.unfinished,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Greeting Banner */}
      <View style={styles.welcomeCard}>
        <View style={styles.stampGreetingContainer}>
<View style={styles.greetingContainer}>
          <Text style={styles.welcomeTitle}>
            {greeting.message}, {userName} {greeting.emoji}
          </Text>

          <Text style={styles.welcomeSubtitle}>
            So many books, so little time.
          </Text>   
</View>               
          <Image
          source={require('../../../assets/stamp.png')}
          style={styles.welcomeBackground}
          resizeMode="contain"
        ></Image>
        </View>

        {/* Reading Goal */}
        <View style={styles.goalCard}>
          <View style={styles.goalHeading}>
            <Feather
              name="target"
              size={22}
              color="#38251B"
            />

            <Text style={styles.goalTitle}>
              Reading Goal
            </Text>

            <TouchableOpacity
              style={styles.editGoalButton}
              onPress={() =>
                navigation.navigate('Profile', {
                  screen: 'EditProfileScreen',
                })
              }
            >
              <Feather name="edit-2" size={12} color="#572D35" />
              <Text style={styles.editGoalText}>Edit Goal</Text>
            </TouchableOpacity>

            {yearlyGoal > 0 && (
              <Text style={styles.goalPercentage}>
                {Math.round(goalProgress)}%
              </Text>
            )}
          </View>

          {yearlyGoal > 0 ? (
            <>
              <Text style={styles.goalSubtitle}>
                {yearlyGoal} books this year
              </Text>

              <View style={styles.progressRow}>
                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${goalProgress}%` },
                    ]}
                  />
                </View>

                <Text style={styles.goalCount}>
                  {booksReadThisYear}/{yearlyGoal}
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.goalSubtitle}>
              Tap Edit Goal to set your reading goal.
            </Text>
          )}
        </View>
      </View>

      {/* Library Loading and Error Messages */}
      {loading && (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="small" color="#572D35" />
          <Text style={styles.statusText}>
            Loading your library...
          </Text>
        </View>
      )}

      {error && (
        <View style={styles.statusContainer}>
          <Feather name="alert-circle" size={22} color="#A33D3D" />
          <Text style={styles.errorText}>
            {error}
          </Text>
        </View>
      )}

      {/* Your Shelves */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>
          Your Shelves
        </Text>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('Shelf', {
              shelfType: 'all',
              shelfTitle: 'All Books',
            })
          }
        >
          <Text style={styles.viewAll}>
            View All →
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.shelfGrid}>
        {shelves.map(shelf => (
          <ShelfCard
            key={shelf.type}
            title={shelf.title}
            count={shelf.count}
            color={shelf.color}
            icon={shelf.icon}
            image={shelf.image}
            onPress={() =>
              navigation.navigate('Shelf', {
                shelfType: shelf.type,
                shelfTitle: shelf.title,
              })
            }
          />
        ))}
      </View>

      {/* Continue Reading */}
      <Text style={styles.sectionTitle}>
        Continue Reading
      </Text>

      {currentBook ? (
        <TouchableOpacity
          style={styles.continueCard}
          onPress={() =>
            navigation.navigate('BookDetails', {
              bookId: currentBook.id,
            })
          }
        >
          {currentBook.thumbnail ? (
            <Image
              source={{ uri: currentBook.thumbnail }}
              style={styles.bookCover}
            />
          ) : (
            <View style={styles.emptyCover}>
              <Feather
                name="book"
                size={28}
                color="#57304F"
              />
            </View>
          )}

          <View style={styles.bookInfo}>
            <Text
              style={styles.bookTitle}
              numberOfLines={2}
            >
              {currentBook.title}
            </Text>

            <Text
              style={styles.bookAuthor}
              numberOfLines={1}
            >
              {Array.isArray(currentBook.authors)
                ? currentBook.authors.join(', ')
                : currentBook.authors || 'Unknown Author'}
            </Text>

            <View style={styles.bookProgressRow}>
              <View style={styles.bookProgressBackground}>
                <View
                  style={[
                    styles.bookProgressFill,
                    { width: `${bookProgress}%` },
                  ]}
                />
              </View>

              <Text style={styles.pageText}>
                p. {currentPage}/{totalPages} ({Math.round(bookProgress)}%)
              </Text>
            </View>
          </View>

          <Feather
            name="chevron-right"
            size={25}
            color="#38251B"
          />
        </TouchableOpacity>
      ) : (
        <View style={styles.emptyReading}>
          <Feather
            name="book-open"
            size={25}
            color="#57304F"
          />

          <Text style={styles.emptyText}>
            No books currently being read.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.home.background,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 55,
    paddingBottom: 120,
  },

  // Greeting Banner //
  welcomeCard: {
    backgroundColor: '#FAF4EB',
    padding: 20,
    marginTop:30,
    marginBottom: 24,
    borderWidth: 1,
    elevation: 3,
    fontFamily:theme.fonts.bold,

    borderColor: '#EADFD3',
  },
  stampGreetingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greetingContainer: {
    flex: 1,
    paddingRight: 12,
    
  },
  welcomeTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#121212',
    marginBottom: 4,
    textTransform:'uppercase',
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: '#7A5C52',
    marginBottom: 4,

  },
  welcomeBackground: {
    width: 120,
    height: 130,
    borderRadius: 6,
    marginRight: -35,
    marginTop:8,
    transform: [{ rotate: '6deg' }],
  },

  // Reading Goal
  goalCard: {
    backgroundColor: '#FFF8F4',
    borderRadius: 4,
    padding: 14,
    marginHorizontal: 12,
    marginTop: -10,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#38251B',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  goalHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  goalTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: '#251C1B',
    flex: 1,
  },

  editGoalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8D5D9',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },

  editGoalText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: '#572D35',
  },

  goalPercentage: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#38251B',
    backgroundColor: '#EADFD9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },

  goalSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    marginTop: 7,
    color: '#554C49',
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },

  progressBackground: {
    flex: 1,
    height: 10,
    backgroundColor: '#E8DCD7',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#c81483e1',
    borderRadius: 10,
  },

  goalCount: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#38251B',
  },

  // Shelves //
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 19,
    color: '#251C1B',
    marginBottom: 12,
  },

  viewAll: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#38251B',
  },

  shelfGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: 26,
  },

  // Continue Reading //
  continueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F4',
    padding: 12,
    borderRadius: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: '#EDE3DD',
  },

  bookCover: {
    width: 65,
    height: 95,
    borderRadius: 5,
  },

  emptyCover: {
    width: 65,
    height: 95,
    backgroundColor: '#E8DCD7',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },

  bookInfo: {
    flex: 1,
  },

  bookTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: '#251C1B',
  },

  bookAuthor: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    marginTop: 5,
    color: '#554C49',
  },

  bookProgressFill: {
  height: '100%',
  backgroundColor: theme.home.continueFill,
  borderRadius: 10,
},

  bookProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },

  bookProgressBackground: {
    flex: 1,
    height: 9,
    backgroundColor: '#E8DCD7',
    borderRadius: 10,
    overflow: 'hidden',
  },

  pageText: {
    fontFamily: theme.fonts.regular,
    fontSize: 9,
    color: '#554C49',
  },

  emptyReading: {
    backgroundColor: '#FFF8F4',
    padding: 22,
    borderRadius: 18,
    alignItems: 'center',
    gap: 10,
  },

  emptyText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#554C49',
    textAlign: 'center',
  },

  statusContainer: {
    backgroundColor: '#FFF8F4',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },

  statusText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#572D35',
    textAlign: 'center',
  },

  errorText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#A33D3D',
    textAlign: 'center',
  },
});