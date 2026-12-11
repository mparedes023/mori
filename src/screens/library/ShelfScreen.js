import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';

import { Feather, FontAwesome } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { theme } from '../../constants/theme';

const MAROON = '#572D35';
const MUTED = '#977F87';

const shelfDesigns = {
  all: {
    color: '#E8DCD0',
    icon: 'book',
    description: 'Every story in your collection.',
  },
  tbr: {
    color: '#ECD6DD',
    icon: 'bookmark',
    description: 'Stories waiting to be discovered.',
  },
  current: {
    color: '#DDE5D5',
    icon: 'book-open',
    description: 'One page at a time.',
  },
  read: {
    color: '#DDD9EA',
    icon: 'check-circle',
    description: 'Stories that stayed with you.',
  },
  favorites: {
    color: '#EBCDD1',
    icon: 'heart',
    description: 'Books close to your heart.',
  },
  unfinished: {
    color: '#E6DFD8',
    icon: 'clock',
    description: 'Perhaps another time.',
  },
};

export default function ShelfScreen({ route, navigation }) {
  const { shelfType, shelfTitle } = route.params;

  const books = useSelector(state => state.books.books);
  const loading = useSelector(state => state.books.loading);
  const error = useSelector(state => state.books.error);

  const design = shelfDesigns[shelfType] || shelfDesigns.all;

  // Filter books based on the selected shelf
  const filteredBooks = books.filter(book => {
    if (shelfType === 'all') return true;
    if (shelfType === 'tbr') return book.status === 'To Be Read';
    if (shelfType === 'current') return book.status === 'Currently Reading';
    if (shelfType === 'read') return book.status === 'Already Read';
    if (shelfType === 'favorites') return book.isFavorite === true;
    if (shelfType === 'unfinished') return book.status === 'Did Not Finish';

    return false;
  });

  // Display the shelf heading
  const renderHeader = () => (
    <>
      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Feather name="chevron-left" size={22} color={MAROON} />
        <Text style={styles.backText}>My Library</Text>
      </Pressable>

      <View
        style={[
          styles.banner,
          { backgroundColor: design.color },
        ]}
      >
        <View style={styles.bannerTop}>
          <View style={styles.bannerText}>
            <Text style={styles.collectionLabel}>
              YOUR COLLECTION
            </Text>

            <Text style={styles.title}>
              {shelfTitle}
            </Text>

            <Text style={styles.subtitle}>
              {design.description}
            </Text>
          </View>

          <View style={styles.bannerIcon}>
            <Feather
              name={design.icon}
              size={32}
              color={MAROON}
            />
          </View>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.count}>
            {filteredBooks.length}{' '}
            {filteredBooks.length === 1 ? 'book' : 'books'} in this shelf
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>
          Your Books
        </Text>

        <Text style={styles.sectionCount}>
          {filteredBooks.length} titles
        </Text>
      </View>

      {error && (
        <Text style={styles.error}>{error}</Text>
      )}
    </>
  );

  // Display an individual book
  const renderBook = ({ item }) => {
    const authors =
      item.authors?.join(', ') || 'Unknown Author';

    const currentPage = Number(item.currentPage) || 0;
    const totalPages = Number(item.pageCount) || 0;

    const progress = totalPages > 0
      ? Math.min(
          Math.round((currentPage / totalPages) * 100),
          100
        )
      : 0;

    return (
      <Pressable
        style={styles.bookCard}
        onPress={() =>
          navigation.navigate('BookDetails', {
            bookId: item.id,
          })
        }
      >
        <View style={styles.coverContainer}>
          {item.thumbnail ? (
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.cover}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholder}>
              <Feather
                name="book-open"
                size={35}
                color={MAROON}
              />
            </View>
          )}

          {item.isFavorite && (
            <View style={styles.favoriteBadge}>
              <FontAwesome
                name="heart"
                size={14}
                color={MAROON}
              />
            </View>
          )}
        </View>

        <View style={styles.bookInformation}>
          <Text
            style={styles.bookTitle}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          <Text
            style={styles.author}
            numberOfLines={1}
          >
            {authors}
          </Text>

          <View style={styles.statusRow}>
            <Feather
              name={
                item.status === 'Already Read'
                  ? 'check-circle'
                  : item.status === 'Currently Reading'
                    ? 'book-open'
                    : item.status === 'Did Not Finish'
                      ? 'clock'
                      : 'bookmark'
              }
              size={12}
              color={MAROON}
            />

            <Text style={styles.statusText}>
              {item.status || 'To Be Read'}
            </Text>
          </View>

          {/* Reading progress */}
          {item.status === 'Currently Reading' && (
            <View style={styles.progressSection}>
              <View style={styles.progressRow}>
                <Text style={styles.progressText}>
                  {currentPage}/{totalPages || '?'} pages
                </Text>

                {totalPages > 0 && (
                  <Text style={styles.progressText}>
                    {progress}%
                  </Text>
                )}
              </View>

              {totalPages > 0 && (
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${progress}%` },
                    ]}
                  />
                </View>
              )}
            </View>
          )}

          {/* Personal star rating */}
          {item.rating > 0 && (
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <FontAwesome
                  key={star}
                  name={star <= item.rating ? 'star' : 'star-o'}
                  size={12}
                  color="#D87939"
                />
              ))}
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  // Display loading or empty shelf message
  const renderEmpty = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="large"
          color={MAROON}
          style={styles.loader}
        />
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View
          style={[
            styles.emptyIcon,
            { backgroundColor: design.color },
          ]}
        >
          <Feather
            name={design.icon}
            size={38}
            color={MAROON}
          />
        </View>

        <Text style={styles.emptyTitle}>
          {error ? 'Unable to load books' : 'A little quiet here'}
        </Text>

        <Text style={styles.emptyMessage}>
          {error
            ? 'Please try again later.'
            : 'There are no books on this shelf yet.'}
        </Text>

        <Pressable
          style={styles.exploreButton}
          onPress={() => navigation.navigate('Search')}
        >
          <Feather name="search" size={16} color="#FFFFFF" />

          <Text style={styles.exploreText}>
            Discover Books
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredBooks}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={renderBook}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F2EE',
  },

  list: {
    paddingHorizontal: 18,
    paddingTop: 45,
    paddingBottom: 130,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 18,
  },

  backText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: MAROON,
  },

  banner: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 25,
  },

  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  bannerText: {
    flex: 1,
  },

  collectionLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 9,
    letterSpacing: 2,
    color: MUTED,
    marginBottom: 8,
  },

  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 25,
    color: MAROON,
    marginBottom: 8,
  },

  subtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    lineHeight: 18,
    color: MAROON,
  },

  bannerIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF65',
    justifyContent: 'center',
    alignItems: 'center',
  },

  countBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF80',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 18,
  },

  count: {
    fontFamily: theme.fonts.medium,
    fontSize: 10,
    color: MAROON,
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: MAROON,
  },

  sectionCount: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: MUTED,
  },

  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  bookCard: {
    width: '48%',
    backgroundColor: '#FFF9F5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5D3D5',
    padding: 10,
  },

  coverContainer: {
    position: 'relative',
    width: '100%',
    height: 185,
    backgroundColor: '#F0E4DF',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cover: {
    width: '100%',
    height: '100%',
  },

  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  favoriteBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F8F2EE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  bookInformation: {
    paddingHorizontal: 3,
    paddingTop: 12,
    paddingBottom: 5,
  },

  bookTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    lineHeight: 18,
    color: MAROON,
    marginBottom: 5,
  },

  author: {
    fontFamily: theme.fonts.regular,
    fontSize: 10,
    color: MUTED,
    marginBottom: 10,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0DFE2',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 7,
  },

  statusText: {
    fontFamily: theme.fonts.medium,
    fontSize: 8,
    color: MAROON,
  },

  progressSection: {
    marginTop: 12,
  },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  progressText: {
    fontFamily: theme.fonts.regular,
    fontSize: 8,
    color: MAROON,
  },

  progressBar: {
    height: 5,
    backgroundColor: '#E5D3D5',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: MAROON,
    borderRadius: 10,
  },

  ratingRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 12,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  emptyTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: MAROON,
    marginBottom: 10,
    textAlign: 'center',
  },

  emptyMessage: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    lineHeight: 20,
    color: MUTED,
    textAlign: 'center',
  },

  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: MAROON,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },

  exploreText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#FFFFFF',
  },

  loader: {
    marginTop: 40,
  },

  error: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#A33D3D',
    textAlign: 'center',
    marginBottom: 15,
  },
});
