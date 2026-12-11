const initialState = {
  books: [],
  loading: false,
  error: null,
};

const booksReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_BOOKS':
      return {
        ...state,
        books: action.payload,
      };

    case 'ADD_BOOK':
      return {
        ...state,
        books: [...state.books, action.payload],
      };

    case 'UPDATE_BOOK':
      return {
        ...state,
        books: state.books.map(book =>
          book.id === action.payload.id
            ? { ...book, ...action.payload }
            : book
        ),
      };

    case 'DELETE_BOOK':
      return {
        ...state,
        books: state.books.filter(
          book => book.id !== action.payload
        ),
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'CLEAR_BOOKS':
      return initialState;

    default:
      return state;
  }
};

export default booksReducer;