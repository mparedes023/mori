import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Feather, FontAwesome } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { useUser } from '../../context/UserContext';
import { theme } from '../../constants/theme';

import {
  saveBookToLibrary,
  editLibraryBook,
  removeLibraryBook,
} from '../../store/actions';

const MAROON = '#572D35';
const ORANGE = '#D87939';

const statuses = [
  'To Be Read',
  'Currently Reading',
  'Already Read',
  'Did Not Finish',
];

export default function BookDetailsScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { user } = useUser();

  const books = useSelector(state => state.books.books);
  const loading = useSelector(state => state.books.loading);

  const selectedBook = route.params?.book;
  const bookId = route.params?.bookId || selectedBook?.id;

  const savedBook = books.find(item => item.id === bookId);

  const book = savedBook || selectedBook;
  const isSaved = !!savedBook;

  const [pageInput, setPageInput] = useState('');
  const [totalPagesInput, setTotalPagesInput] = useState('');
  const [showStatuses, setShowStatuses] = useState(false);
  const [saving, setSaving] = useState(false);

  // Update page input when reading progress changes
  useEffect(() => {
    setPageInput(String(savedBook?.currentPage || 0));
  }, [savedBook?.currentPage, bookId]);

  // Add book to library
  const handleSave = async () => {
    if (!user) {
      Alert.alert('Please log in to save books.');
      return;
    }

    if (saving || loading) return;

    setSaving(true);

    try {
      const success = await dispatch(
        saveBookToLibrary(user.uid, book)
      );

      if (success) {
        Alert.alert('Book added to To Be Read.');
      } else {
        Alert.alert('Unable to save book.');
      }
    } finally {
      setSaving(false);
    }
  };

  // Update a saved book
  const updateBook = async (updates) => {
    if (!user || !isSaved || saving || loading) {
      return false;
    }

    setSaving(true);

    try {
      const success = await dispatch(
        editLibraryBook(user.uid, bookId, updates)
      );

      if (!success) {
        Alert.alert('Unable to update book.');
      }

      return success;
    } finally {
      setSaving(false);
    }
  };

  // Change reading status
  const handleStatus = async (status) => {
    const updates = {
      status: status,
    };

    if (status === 'Already Read') {
      updates.completedDate = new Date().toISOString();

      if (book.pageCount > 0) {
        updates.currentPage = book.pageCount;
      }
    } else {
      updates.completedDate = null;
    }

    const success = await updateBook(updates);

    if (success) {
      setShowStatuses(false);
    }
  };

  // Add or remove favorite
  const handleFavorite = () => {
    if (!isSaved) {
      Alert.alert('Add this book to your library first.');
      return;
    }

    updateBook({
      isFavorite: !savedBook.isFavorite,
    });
  };

  // Update personal rating
  const handleRating = (rating) => {
    updateBook({
      rating: rating,
    });
  };

  // Update total pages
  const handleTotalPages = async () => {
    const pages = Number(totalPagesInput);

    if (!Number.isInteger(pages) || pages <= 0) {
      Alert.alert('Please enter a valid total page count.');
      return;
    }

    if (pages < (savedBook?.currentPage || 0)) {
      Alert.alert('Total pages cannot be less than your current page.');
      return;
    }

    const success = await updateBook({
      pageCount: pages,
    });

    if (success) {
      setTotalPagesInput('');
      Alert.alert('Total pages updated.');
    }
  };

  // Update reading progress
  const handleProgress = async () => {
    const page = Number(pageInput);

    if (
      pageInput.trim() === '' ||
      !Number.isInteger(page) ||
      page < 0
    ) {
      Alert.alert('Please enter a valid page number.');
      return;
    }

    if (book.pageCount > 0 && page > book.pageCount) {
      Alert.alert(
        `Page number cannot exceed ${book.pageCount}.`
      );
      return;
    }

    const updates = {
      currentPage: page,
    };

    if (book.pageCount > 0 && page === book.pageCount) {
      updates.status = 'Already Read';
      updates.completedDate = new Date().toISOString();
    } else if (page > 0) {
      updates.status = 'Currently Reading';
      updates.completedDate = null;
    } else {
      updates.status = 'To Be Read';
      updates.completedDate = null;
    }

    const success = await updateBook(updates);

    if (success) {
      Alert.alert('Reading progress updated.');
    }
  };

  // Remove book from library
  const handleRemove = () => {
    Alert.alert(
      'Remove Book',
      'Are you sure you want to remove this book from your library?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            if (!user || saving || loading) return;

            setSaving(true);

            try {
              const success = await dispatch(
                removeLibraryBook(user.uid, bookId)
              );

              if (success) {
                navigation.goBack();
              } else {
                Alert.alert('Unable to remove book.');
              }
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  // Handle loading and missing books
  if (!book) {
    return (
      <View style={styles.emptyContainer}>
        {loading ? (
          <ActivityIndicator size="large" color={MAROON} />
        ) : (
          <>
            <Text style={styles.message}>
              Book not found.
            </Text>

            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>Go Back</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  const authors =
    book.authors?.join(', ') ||
    book.author ||
    'Unknown Author';

  const categories = book.categories || book.genres || [];

  const currentPage = savedBook?.currentPage || 0;
  const totalPages = book.pageCount || 0;

  const progress = totalPages > 0
    ? Math.min(
      Math.round((currentPage / totalPages) * 100),
      100
    )
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Back and favorite buttons */}
      <View style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <Feather
            name="arrow-left"
            size={25}
            color={MAROON}
          />
        </Pressable>

        <Pressable
          onPress={handleFavorite}
          disabled={saving || loading}
          style={styles.iconButton}
        >
          <FontAwesome
            name={savedBook?.isFavorite ? 'heart' : 'heart-o'}
            size={25}
            color={MAROON}
          />
        </Pressable>
      </View>

      {/* Book information */}
      <View style={styles.bookInfo}>
        {book.thumbnail ? (
          <Image
            source={{ uri: book.thumbnail }}
            style={styles.cover}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.cover, styles.placeholder]}>
            <Feather
              name="book-open"
              size={35}
              color={MAROON}
            />
          </View>
        )}

        <View style={styles.details}>
          <Text style={styles.title}>
            {book.title}
          </Text>

          <Text style={styles.author}>
            {authors}
          </Text>

          <Text style={styles.infoText}>
            {totalPages > 0
              ? `${totalPages} pages`
              : 'Page count unavailable'}
          </Text>

          {categories.length > 0 && (
            <Text style={styles.infoText}>
              {categories.join(', ')}
            </Text>
          )}

          {book.publishedDate && (
            <Text style={styles.infoText}>
              Published: {book.publishedDate}
            </Text>
          )}

          <Pressable
            style={[
              styles.primaryButton,
              isSaved && styles.savedButton,
            ]}
            onPress={handleSave}
            disabled={isSaved || saving || loading}
          >
            <Feather
              name={isSaved ? 'check' : 'bookmark'}
              size={17}
              color={isSaved ? MAROON : '#FFFFFF'}
            />

            <Text
              style={[
                styles.buttonText,
                isSaved && styles.savedButtonText,
              ]}
            >
              {isSaved ? 'In Your Library' : 'Add to Library'}
            </Text>
          </Pressable>
        </View>
      </View>

      {saving && (
        <ActivityIndicator
          size="small"
          color={MAROON}
          style={styles.loader}
        />
      )}

      {/* Library management */}
      {isSaved && (
        <>
          {/* Reading status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Reading Status
            </Text>

            <Pressable
              style={styles.statusButton}
              disabled={saving || loading}
              onPress={() => setShowStatuses(!showStatuses)}
            >
              <Text style={styles.statusText}>
                {savedBook.status || 'To Be Read'}
              </Text>

              <Feather
                name={showStatuses ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={MAROON}
              />
            </Pressable>

            {showStatuses && (
              <View style={styles.statusOptions}>
                {statuses.map(status => (
                  <Pressable
                    key={status}
                    disabled={saving || loading}
                    onPress={() => handleStatus(status)}
                    style={[
                      styles.statusOption,
                      savedBook.status === status &&
                      styles.selectedStatus,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {status}
                    </Text>

                    {savedBook.status === status && (
                      <Feather
                        name="check"
                        size={17}
                        color={MAROON}
                      />
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Reading progress */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Reading Progress
            </Text>

            {totalPages === 0 && (
              <View style={styles.totalPagesSection}>
                <Text style={styles.infoText}>
                  Total page count unavailable. Enter the number
                  of pages in your copy.
                </Text>

                <Text style={styles.inputLabel}>
                  Total Pages
                </Text>

                <TextInput
                  style={styles.pageInput}
                  value={totalPagesInput}
                  onChangeText={setTotalPagesInput}
                  keyboardType="number-pad"
                  placeholder="Enter total pages"
                  placeholderTextColor="#977F87"
                  editable={!saving && !loading}
                />

                <Pressable
                  style={styles.primaryButton}
                  onPress={handleTotalPages}
                  disabled={saving || loading}
                >
                  <Text style={styles.buttonText}>
                    Save Total Pages
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={styles.progressRow}>
              <Text style={styles.infoText}>
                {currentPage} of {totalPages || '?'} pages
              </Text>

              {totalPages > 0 && (
                <Text style={styles.infoText}>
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

            <Text style={styles.inputLabel}>
              Current page
            </Text>

            <TextInput
              style={styles.pageInput}
              value={pageInput}
              onChangeText={setPageInput}
              keyboardType="number-pad"
              placeholder="Enter page number"
              placeholderTextColor="#977F87"
              editable={!saving && !loading}
            />

            <Pressable
              style={styles.primaryButton}
              onPress={handleProgress}
              disabled={saving || loading}
            >
              <Text style={styles.buttonText}>
                Update Progress
              </Text>
            </Pressable>
          </View>

          {/* Personal rating */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Your Rating
            </Text>

            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <Pressable
                  key={star}
                  disabled={saving || loading}
                  onPress={() => handleRating(star)}
                >
                  <FontAwesome
                    name={
                      star <= (savedBook.rating || 0)
                        ? 'star'
                        : 'star-o'
                    }
                    size={30}
                    color={ORANGE}
                  />
                </Pressable>
              ))}
            </View>

            <Text style={styles.ratingText}>
              {savedBook.rating > 0
                ? `${savedBook.rating} out of 5 stars`
                : 'Tap a star to rate this book'}
            </Text>
          </View>
        </>
      )}

      {/* Book description */}
      <View style={styles.descriptionSection}>
        <Text style={styles.sectionTitle}>
          About This Book
        </Text>

        <Text style={styles.description}>
          {book.description || 'No description available.'}
        </Text>
      </View>

      {/* Remove book */}
      {isSaved && (
        <Pressable
          style={styles.removeButton}
          onPress={handleRemove}
          disabled={saving || loading}
        >
          <Feather
            name="trash-2"
            size={18}
            color="#A33D3D"
          />

          <Text style={styles.removeText}>
            Remove from Library
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.details.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 120,
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: '#F8F2EE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  message: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: MAROON,
  },

  backText: {
    fontFamily: theme.fonts.medium,
    color: MAROON,
    marginTop: 15,
    textDecorationLine: 'underline',
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  iconButton: {
    backgroundColor: '#F0DFE2',
    padding: 10,
    borderRadius: 25,
  },

  bookInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 25,
  },

  cover: {
    width: 120,
    height: 180,
    borderRadius: 8,
    backgroundColor: '#E8C5D4',
  },

  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  details: {
    flex: 1,
    justifyContent: 'center',
  },

  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    color: MAROON,
    marginBottom: 8,
  },

  author: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: '#977F87',
    marginBottom: 10,
  },

  infoText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: MAROON,
    marginBottom: 5,
  },

  primaryButton: {
    flexDirection: 'row',
    backgroundColor: MAROON,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
  },

  buttonText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: '#FFFFFF',
    textAlign: 'center',
  },

  savedButton: {
    backgroundColor: '#EACDD1',
  },

  savedButtonText: {
    color: MAROON,
  },

  section: {
    backgroundColor: '#F0DFE2',
    padding: 16,
    borderRadius: 15,
    marginBottom: 18,
  },

  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: MAROON,
    marginBottom: 14,
  },

  statusButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F2EE',
    padding: 13,
    borderRadius: 10,
  },

  statusText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: MAROON,
  },

  statusOptions: {
    marginTop: 8,
    backgroundColor: '#F8F2EE',
    borderRadius: 10,
    overflow: 'hidden',
  },

  statusOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 13,
  },

  selectedStatus: {
    backgroundColor: '#EACDD1',
  },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  progressBar: {
    height: 9,
    backgroundColor: '#D6BFCB',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },

  progressFill: {
    height: '100%',
    backgroundColor: MAROON,
    borderRadius: 10,
  },

  inputLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: MAROON,
    marginBottom: 7,
  },

  pageInput: {
    backgroundColor: '#F8F2EE',
    borderWidth: 1,
    borderColor: '#D6BFCB',
    borderRadius: 10,
    padding: 12,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: MAROON,
  },

  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginVertical: 8,
  },

  ratingText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: MAROON,
    textAlign: 'center',
    marginTop: 8,
  },

  descriptionSection: {
    marginTop: 5,
    marginBottom: 25,
  },

  description: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    lineHeight: 22,
    color: MAROON,
  },

  removeButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#A33D3D',
    borderRadius: 10,
    padding: 14,
  },

  removeText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: '#A33D3D',
  },

  loader: {
    marginBottom: 15,
  },

  totalPagesSection: {
  marginBottom: 20,
  paddingBottom: 15,
  borderBottomWidth: 1,
  borderBottomColor: '#D6BFCB',
},
});