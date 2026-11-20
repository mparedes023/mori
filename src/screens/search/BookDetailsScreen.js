import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { theme } from '../../constants/theme';

export default function BookDetailsScreen({ route, navigation }) {
  // Get the selected book from navigation
  const book = route.params?.book || {};

  const [readingStatus, setReadingStatus] = useState(
    book.status || 'To Be Read'
  );

  const [addedToShelf, setAddedToShelf] = useState(
    Boolean(book.status)
  );

  // Book information
  const title = book.title || 'Unknown Title';

  const author = Array.isArray(book.authors)
    ? book.authors.join(', ')
    : book.author || 'Unknown Author';

  const thumbnail = book.thumbnail;
  const description = book.description || 'No description available.';
  const totalPages = Number(book.pageCount) || 0;
  const pagesRead = Number(book.pagesRead) || 0;
  const publisher = book.publisher || 'Unknown';
  const publishedDate = book.publishedDate || 'Unknown';

  const genres = Array.isArray(book.genres)
    ? book.genres
    : [];

  // Rating
  const rating = Math.min(5, Math.max(0, Number(book.rating) || 0));
  const ratingsCount = book.ratingsCount || 0;
  const filledStars = Math.round(rating);

  // Reading progress
  const progress = totalPages > 0
    ? Math.min(100, Math.max(0, Math.round((pagesRead / totalPages) * 100)))
    : 0;

  const statuses = [
    'To Be Read',
    'Currently Reading',
    'Already Read',
    'Did Not Finish',
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Back Button and Title */}
        <View style={styles.pageHeader}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Feather
              name="chevron-left"
              size={30}
              color="#251C1B"
            />
          </Pressable>

          <Text style={styles.pageTitle}>
            Book Details
          </Text>
        </View>

        {/* Book Cover and Information */}
        <View style={styles.bookSection}>
          {thumbnail ? (
            <Image
              source={{ uri: thumbnail }}
              style={styles.bookCover}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderCover}>
              <Feather
                name="book"
                size={40}
                color="#57304F"
              />
            </View>
          )}

          <View style={styles.bookInfo}>
            <Text style={styles.bookTitle}>
              {title}
            </Text>

            <Text style={styles.author}>
              {author}
            </Text>

            {/* Genres */}
            <View style={styles.genreRow}>
              {genres.slice(0, 2).map((genre, index) => (
                <View style={styles.genreTag} key={index}>
                  <Text style={styles.genreText}>
                    {genre}
                  </Text>
                </View>
              ))}
            </View>

            {/* Rating */}
            <View style={styles.ratingRow}>
              <Text style={styles.stars}>
                <Text style={styles.filledStars}>
                  {'★'.repeat(filledStars)}
                </Text>
                {'★'.repeat(5 - filledStars)}
              </Text>

              <Text style={styles.ratingText}>
                {rating} ({ratingsCount})
              </Text>
            </View>

            {/* Add to Shelf Button */}
            <Pressable
              style={styles.shelfButton}
              onPress={() => setAddedToShelf(!addedToShelf)}
            >
              <Text style={styles.shelfButtonText}>
                {addedToShelf ? 'Added to Shelf' : 'Add to Shelf'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Reading Status */}
        <Text style={styles.sectionTitle}>
          Reading Status
        </Text>

        <View style={styles.statusRow}>
          {statuses.map((status) => (
            <Pressable
              key={status}
              style={[
                styles.statusButton,
                readingStatus === status && styles.selectedStatus,
              ]}
              onPress={() => setReadingStatus(status)}
            >
              <Text style={styles.statusText}>
                {status}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Reading Progress */}
        <Text style={styles.sectionTitle}>
          Your Progress
        </Text>

        <Text style={styles.pagesText}>
          {pagesRead}/{totalPages} Pages
        </Text>

        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.progressText}>
            {progress}%
          </Text>
        </View>

        {/* Overview */}
        <Text style={styles.sectionTitle}>
          Overview
        </Text>

        <Text style={styles.overviewText}>
          {description}
        </Text>

        <View style={styles.divider} />

        {/* Additional Book Details */}
        <View style={styles.detailRow}>
          <Feather
            name="book-open"
            size={27}
            color="#251C1B"
          />
          <Text style={styles.detailText}>
            <Text style={styles.detailLabel}>Pages: </Text>
            {totalPages || 'Unknown'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather
            name="calendar"
            size={27}
            color="#251C1B"
          />
          <Text style={styles.detailText}>
            <Text style={styles.detailLabel}>Published: </Text>
            {publishedDate}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather
            name="home"
            size={27}
            color="#251C1B"
          />
          <Text style={styles.detailText}>
            <Text style={styles.detailLabel}>Publisher: </Text>
            {publisher}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather
            name="layers"
            size={27}
            color="#251C1B"
          />
          <Text style={styles.detailText}>
            <Text style={styles.detailLabel}>Genres: </Text>
            {genres.length > 0
              ? genres.join(', ')
              : 'Unknown'}
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#97B7D0',
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 100,
    paddingBottom: 60,
  },

  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 35,
  },

  backButton: {
    marginRight: 15,
  },

  pageTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 25,
    color: '#251C1B',
  },

  bookSection: {
    flexDirection: 'row',
    marginBottom: 35,
  },

  bookCover: {
    width: 140,
    height: 185,
    borderRadius: 7,
    marginRight: 15,
  },

  placeholderCover: {
    width: 140,
    height: 185,
    backgroundColor: '#D9D9D9',
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  bookInfo: {
    flex: 1,
    paddingTop: 5,
  },

  bookTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: '#251C1B',
  },

  author: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: '#251C1B',
    marginTop: 3,
    marginBottom: 12,
  },

  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    gap: 5,
  },

  genreTag: {
    backgroundColor: '#D9D9D9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  genreText: {
    fontFamily: theme.fonts.medium,
    fontSize: 9,
    color: '#251C1B',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 15,
  },

  stars: {
    fontSize: 16,
    color: '#251C1B',
  },

  filledStars: {
    color: '#FF3131',
  },

  ratingText: {
    fontFamily: theme.fonts.regular,
    fontSize: 10,
    color: '#251C1B',
    marginLeft: 5,
  },

  shelfButton: {
    backgroundColor: '#251C1B',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 25,
    alignItems: 'center',
  },

  shelfButtonText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: '#FFFFFF',
  },

  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    color: '#251C1B',
    marginBottom: 15,
  },

  statusRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 40,
  },

  statusButton: {
    flex: 1,
    minHeight: 60,
    backgroundColor: '#D9D9D9',
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },

  selectedStatus: {
    borderWidth: 2,
    borderColor: '#F59B52',
  },

  statusText: {
    fontFamily: theme.fonts.medium,
    fontSize: 9,
    color: '#251C1B',
    textAlign: 'center',
  },

  pagesText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: '#251C1B',
    textAlign: 'right',
    marginBottom: 8,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 40,
  },

  progressBar: {
    flex: 1,
    height: 20,
    backgroundColor: '#D9D9D9',
    borderRadius: 20,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#49002F',
    borderRadius: 20,
  },

  progressText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: '#251C1B',
  },

  overviewText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    lineHeight: 23,
    color: '#251C1B',
    marginBottom: 20,
  },

  divider: {
    height: 1,
    backgroundColor: '#D9D9D9',
    marginBottom: 25,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    gap: 15,
  },

  detailText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: '#251C1B',
    flex: 1,
  },

  detailLabel: {
    fontFamily: theme.fonts.bold,
  },
});