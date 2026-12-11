import {
  getUserBooks,
  saveUserBook,
  updateUserBook,
  deleteUserBook,
} from '../services/libraryService';

export const setBooks = (books) => ({
  type: 'SET_BOOKS',
  payload: books,
});

export const addBook = (book) => ({
  type: 'ADD_BOOK',
  payload: book,
});

export const updateBook = (book) => ({
  type: 'UPDATE_BOOK',
  payload: book,
});

export const deleteBook = (bookId) => ({
  type: 'DELETE_BOOK',
  payload: bookId,
});

export const setLoading = (loading) => ({
  type: 'SET_LOADING',
  payload: loading,
});

export const setError = (error) => ({
  type: 'SET_ERROR',
  payload: error,
});

export const clearBooks = () => ({
  type: 'CLEAR_BOOKS',
});

export const fetchBooks = (userId) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(setError(null));

  try {
    const books = await getUserBooks(userId);
    dispatch(setBooks(books));
  } catch (error) {
    dispatch(setError('Unable to load your books.'));
  } finally {
    dispatch(setLoading(false));
  }
};

export const saveBookToLibrary = (userId, book) =>
  async (dispatch, getState) => {
    dispatch(setError(null));

    try {
      const existingBook = getState().books.books.find(
        item => item.id === book.id
      );

      if (existingBook) {
        return false;
      }

      const newBook = {
        id: book.id,
        title: book.title || 'Unknown Title',
        authors: book.authors || ['Unknown Author'],
        thumbnail: book.thumbnail || null,
        description: book.description || '',
        pageCount: book.pageCount || 0,
        categories: book.categories || [],
        currentPage: 0,
        status: 'To Be Read',
        isFavorite: false,
        rating: 0,
        dateAdded: new Date().toISOString(),
      };

      await saveUserBook(userId, newBook);
      dispatch(addBook(newBook));

      return true;
    } catch (error) {
      dispatch(setError('Unable to save the book.'));
      return false;
    }
  };

  export const editLibraryBook = (userId, bookId, updates) =>
  async (dispatch) => {
    dispatch(setError(null));

    try {
      await updateUserBook(userId, bookId, updates);

      dispatch(updateBook({
        ...updates,
        id: bookId,
      }));

      return true;
    } catch (error) {
      dispatch(setError('Unable to update the book.'));
      return false;
    }
  };

  export const removeLibraryBook = (userId, bookId) =>
  async (dispatch) => {
    dispatch(setError(null));

    try {
      await deleteUserBook(userId, bookId);
      dispatch(deleteBook(bookId));

      return true;
    } catch (error) {
      dispatch(setError('Unable to remove the book.'));
      return false;
    }
  };