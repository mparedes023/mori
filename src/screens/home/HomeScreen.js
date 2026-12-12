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
    return { message: 'Good Morning', emoji: '⋆˚꩜｡⋆' };
  } else if (hour >= 12 && hour < 17) {
    return { message: 'Good Afternoon', emoji: '⋆☀︎⋆' };
  } else if (hour >= 17 && hour < 21) {
    return { message: 'Good Evening', emoji: 'ᯓ★' };
  } else {
    return { message: 'Good Night', emoji: '⋆.˚☾' };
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
            So many books to read, so little time.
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
      <View styles={styles.dashedContainer}>
            <View style={styles.dashedLine}></View>
      </View>
     
      {/* Your Shelves */}
    <View style={styles.archiveCard}>
  <View style={styles.archiveCardHeader}>
      <View style={styles.sectionHeading}>
      <Text style={styles.archiveStampText}>
        {userName.toUpperCase()}'S{'\n'}BOOK ARCHIVE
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
      <View style={styles.libraryContainer}>
              <Image
                source={require('../../../assets/library.png')}
                style={styles.libraryBackground}
                resizeMode="contain"
              ></Image>
      </View>   
      <View style={styles.shelfGrid}>
        {shelves.map(shelf => (
          <ShelfCard
            key={shelf.type}
            title={shelf.title}
            count={shelf.count}
            color={shelf.color}
            icon={shelf.icon}
            // image={shelf.image}
            onPress={() =>
              navigation.navigate('Shelf', {
                shelfType: shelf.type,
                shelfTitle: shelf.title,
              })
            }
          />
        ))}
      </View>
      </View>
      </View>

      <View style={styles.dashedContainer}>
            <View style={styles.dashedLine}></View>
      </View>
      {/* Continue Reading */}
      <Text style={styles.continueTitle}>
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
    paddingHorizontal: 10,
    paddingTop: 15,
    paddingBottom: 120,
  },

  // Greeting Banner //
  welcomeCard: {
    backgroundColor: '#94e6e5',
    padding: 12,
    marginTop:30,
    marginBottom: 24,
    borderWidth: 1,
    elevation: 3,
    fontFamily:theme.fonts.bold,
    borderWidth: 1,
    borderColor: '#1E1A1D',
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
    paddingLeft:5,
  },
  welcomeTitle: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight:33,
    color: '#121212',
    marginBottom: 4,
    textTransform:'uppercase',
    fontFamily:theme.fonts.bold,

  },
  userName:{
    textTransform:'uppercase',

  },
  welcomeSubtitle: {
    fontSize: 12,

    color: '#666666',
    marginBottom: 4,
    fontFamily:theme.fonts.bold,


  },
  welcomeBackground: {
    width: 140,
    height: 130,
    borderRadius: 6,
    marginRight: -30,
    marginTop:20,
    transform: [{ rotate: '6deg' }],
  },
  libraryContainer:{
justifyContent:'center',
alignItems:'center',

  },
  libraryBackground: {
    // opacity:0.9,
    borderRadius: 6,
    marginTop:10,
    width: 220, 
    height: 75,
    marginBottom:20,
  },
  // Reading Goal
  goalCard: {
    backgroundColor: '#FFF8F4',

    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E1A1D',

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
    textTransform:'uppercase',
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
    backgroundColor: '#c814839b',
    borderRadius: 10,
  },

  goalCount: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#38251B',
  },

  // Shelves //
  archiveCard: {
    backgroundColor: '#e8f1f4',
    borderWidth: 1,
    borderColor: '#1E1A1D',
    overflow: 'hidden',
    marginTop: 18,
    marginBottom: 22,
  },

  archiveCardHeader: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1A1D',
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  sectionTitle: {
    letterSpacing: 1.5,


    fontFamily: theme.fonts.bold,
    transform: [{ rotate: '-0.8deg' }],
    fontSize: 16,
    color: '#f1e6e5',
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor:'rgb(207, 8, 137)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 3,
    elevation:3,
  },
  archiveStampBadge: {
    // backgroundColor: '#b10d65d2', 
    paddingVertical: 5,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: '#FAF6F0', 


    borderStyle: 'dashed', 
    transform: [{ rotate: '-8deg' }],
    shadowColor: '#352d2a',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    justifyContent:'space-between',
    alignItems:'center',
    display:'flex',
    marginBottom:10,
},
archiveStampText: {
    fontFamily: theme.fonts.bold,
    lineHeight:20,

    fontSize: 20,
    letterSpacing: 0.2,
    color: '#090909',
    // transform: [{ rotate: '-8deg' }],
    textAlign:'left',

},

  continueTitle:{
    fontFamily: theme.fonts.bold,
    marginBottom:10,
    marginTop:30,
    fontSize: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#1E1A1D',
  },
  viewAll: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#38251B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#1E1A1D',
    backgroundColor: '#E8F8F7'
  },

  shelfGrid: {
    flexDirection: 'column',

    overflow: 'hidden',
    marginBottom: 22,
    paddingHorizontal:20,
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

  dashedLineContainer: {
  height: 1, 
  width: '100%',
  overflow: 'hidden',
  marginVertical: 12,
},
  dashedLine: {
    borderWidth: 1,
    borderStyle: 'dashed',
    width: '100%',
    marginVertical: 12,
    height:2,
  },
});