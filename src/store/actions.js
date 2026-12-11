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