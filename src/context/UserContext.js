
import { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // get the user's firestore document
  const refreshUserData = async (uid = auth.currentUser?.uid) => {
    if (!uid) {
      setUserData(null);
      return null;
    }

    const docSnap = await getDoc(doc(db, 'users', uid));

if (docSnap.exists()) {
  const data = docSnap.data();
  setUserData(data);
  return data;
}

return null;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(true);

      try {
        if (currentUser) {
          await refreshUserData(currentUser.uid);
        } else {
          setUserData(null);
        }
      } catch (error) {
        console.log('Error fetching user data:', error);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // update user profile in firestore
  const updateUserData = async (updatedData) => {
    if (!user) return;

    await updateDoc(doc(db, 'users', user.uid), updatedData);

    setUserData((prevData) => ({
      ...prevData,
      ...updatedData,
    }));
  };

  return (
    <UserContext.Provider
      value={{
        user,
        userData,
        setUserData,
        updateUserData,
        refreshUserData,
        loading,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
