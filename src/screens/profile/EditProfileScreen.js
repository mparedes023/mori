import { useState } from 'react';
import { ScrollView, TouchableOpacity, Text, TextInput, Image, StyleSheet, View, ActivityIndicator } from 'react-native';


import { useUser } from '../../context/UserContext';
import { useNavigation } from '@react-navigation/native';

import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../constants/theme';

export default function EditProfileScreen() {

  const { userData, updateUserData } = useUser();
  const navigation = useNavigation();

  // profile information
  const [name, setName] = useState(userData?.name || '');
  const [bio, setBio] = useState(userData?.bio || '');
  const [favouriteGenre, setFavouriteGenre] = useState(userData?.favouriteGenre || '');
  const [currentlyReading, setCurrentlyReading] = useState(
    userData?.currentlyReading || ''
  );

  const [readingGoal, setReadingGoal] = useState(
    String(userData?.readingGoal || '')
  );


  const [imageUri, setImageUri] = useState(
    userData?.photoURL || null
  );
  const [saving, setSaving] = useState(false);

  const uploadProfilePicture = async () => {
    if (!imageUri || imageUri === userData?.photoURL) {
      return userData?.photoURL || null;
    }


    const response = await fetch(imageUri);
    const blob = await response.blob();

    const formData = new FormData();


    formData.append('file', blob, 'profile.jpg');
    formData.append('upload_preset', 'mori_profiles');

    const uploadResponse = await fetch(
      'https://api.cloudinary.com/v1_1/az56mmx0/image/upload',
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await uploadResponse.json();

    if (!uploadResponse.ok) {
      throw new Error(data.error?.message || 'Image upload failed');
    }


    return data.secure_url;
  };


  // open image gallery

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert('Permission to access photos is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // save profile information

  const saveProfile = async () => {
    try {
      setSaving(true);
      const photoURL = await uploadProfilePicture();

      await updateUserData({
        name: name.trim(),
        bio: bio.trim(),
        favouriteGenre: favouriteGenre.trim(),
        currentlyReading: currentlyReading.trim(),
        photoURL: photoURL,
        readingGoal: Number(readingGoal) || 0,

      });

      navigation.goBack();
    } catch (error) {

      console.log('Error updating profile:', error);
      alert('Could not update profile. Please try again.');

    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.editTitle}>CUSTOMIZE PROFILE</Text>


      <TouchableOpacity onPress={pickImage}>
        <Image
          source={
            imageUri
              ? { uri: imageUri }
              : require('../../../assets/melody.jpg')
          }
          style={styles.userImage}
        />
        <Text style={styles.changePhoto}>Change photo</Text>
      </TouchableOpacity>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Enter name"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />

        <TextInput
          placeholder="Target reading goal..."
          value={readingGoal}
          onChangeText={setReadingGoal}
          keyboardType="number-pad"
          style={styles.input}
        />

        <TextInput
          placeholder="Tell us about yourself..."
          value={bio}
          onChangeText={setBio}
          style={[styles.input, styles.bioInput]}
          multiline
        />

        <TextInput
          placeholder="Tell us your favourite book genre..."
          value={favouriteGenre}
          onChangeText={setFavouriteGenre}
          style={[styles.input, styles.favouriteGenreInput]}
          multiline
        />
        <TextInput
          placeholder="What are you currently reading..."
          value={currentlyReading}
          onChangeText={setCurrentlyReading}
          style={[styles.input, styles.currentlyReadingInput]}
          multiline
        />
      </View>



      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveProfile}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.saveText}>SAVE CHANGES</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  container: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(198, 202, 207, 0.39)',
    flexGrow: 1,
  },

  editTitle: {
    fontFamily: theme.fonts.bold,
    marginTop: 50,
    marginBottom: 30,
    fontSize: 25,
  },

  userImage: {
    width: 150,
    height: 150,
    borderRadius: 75,

    marginBottom: 5,
    borderWidth: 2,
    borderColor: 'black',
  },

  changePhoto: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    textAlign: 'center',

    marginBottom: 30,
    textDecorationLine: 'underline',
  },

  inputContainer: {
    width: '100%',
    gap: 10,
  },

  input: {
    backgroundColor: 'rgba(168, 169, 170, 0.16)',
    fontFamily: theme.fonts.regular,
    width: '100%',

    padding: 12,
    borderRadius: 8,
    fontSize: 14,
  },

  bioInput: {
    height: 100,
    textAlignVertical: 'top',
  },

  saveButton: {
    backgroundColor: theme.colors?.primary || '#393939',
    padding: 15,

    borderRadius: 10,
    width: '100%',
    alignItems: 'center',

    marginTop: 30,
  },

  saveText: {
    color: '#ffffff',

    fontFamily: theme.fonts.bold,
    fontSize: 14,
  },
});
