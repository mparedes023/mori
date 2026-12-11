const API_URL = 'https://www.googleapis.com/books/v1/volumes';
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY;

// formats the Google Books response into a consistent book object
const formatBook = (book) => {
    const info = book.volumeInfo;

    // id title author image description pagecount publishedDate publisher category
    return {
        id: book.id,
        title: info.title || 'Unknown Title',
        authors: info.authors || ['Unknown Author'],
        thumbnail: (
            info.imageLinks?.thumbnail ||
            info.imageLinks?.smallThumbnail ||
            ''
        ).replace('http://', 'https://'),
        description: info.description || 'No description available.',
        pageCount: info.pageCount || 0,
        publishedDate: info.publishedDate || 'Unknown',
        publisher: info.publisher || 'Unknown Publisher',
        categories: info.categories || [],
        rating: info.averageRating ?? null,
        ratingsCount: info.ratingsCount || 0,
    };
};

// searches Google Books using a search term

export const searchBooks = async (query) => {
  const term = query.trim();

  if (!term) {
    return [];
  }

  let url = `${API_URL}?q=${encodeURIComponent(term)}&maxResults=40&printType=books&langRestrict=en`;

  if (API_KEY) {
    url += `&key=${encodeURIComponent(API_KEY)}`;
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Google Books API error: ${response.status}`);
  }

  const data = await response.json();

  return (data.items || [])
    .map(formatBook)
    .filter(book =>
      book.title !== 'Unknown Title' &&
      book.thumbnail !== ''
    );
};

