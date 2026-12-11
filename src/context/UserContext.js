import { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc,updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const docSnap = await getDoc(doc(db, 'users', currentUser.uid));
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } else {
        setUserData(null);
      }

      setLoading(false);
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
    <UserContext.Provider value={{ user, userData, setUserData, updateUserData, loading }}>
      {children}
    </UserContext.Provider>
  );


}
export function useUser() {
  return useContext(UserContext);
}
