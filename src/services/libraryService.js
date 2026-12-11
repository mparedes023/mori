import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

import { db } from '../config/firebase';

// Retrieve saved books
export const getUserBooks = async (userId) => {
  const booksRef = collection(db, 'users', userId, 'books');
  const snapshot = await getDocs(booksRef);

  return snapshot.docs.map(document => ({
    ...document.data(),
    id: document.id,
  }));
};

// Save a book
export const saveUserBook = async (userId, book) => {
  const bookRef = doc(db, 'users', userId, 'books', book.id);

  await setDoc(bookRef, book, { merge: true });

  return book;
};

// Update a book
export const updateUserBook = async (userId, bookId, updates) => {
  const bookRef = doc(db, 'users', userId, 'books', bookId);

  await updateDoc(bookRef, updates);
};

// Delete a book
export const deleteUserBook = async (userId, bookId) => {
  const bookRef = doc(db, 'users', userId, 'books', bookId);

  await deleteDoc(bookRef);
};