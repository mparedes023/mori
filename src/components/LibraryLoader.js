import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useUser } from '../context/UserContext';
import { fetchBooks, clearBooks } from '../store/actions';

const LibraryLoader = () => {
  const { user } = useUser();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearBooks());

    if (user) {
      dispatch(fetchBooks(user.uid));
    }
  }, [user, dispatch]);

  return null;
};

export default LibraryLoader;