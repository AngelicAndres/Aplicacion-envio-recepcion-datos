import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { savePhoto } from './dbService';
import { getCurrentLocation } from './locationService';

export async function requestCameraPermission() {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
}

export async function takePhoto() {
  const granted = await requestCameraPermission();
  if (!granted) throw new Error('Permiso de cámara denegado');

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
    allowsEditing: false,
  });

  if (result.canceled) return null;
  return result.assets[0];
}

export async function pickFromGallery() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });

  if (result.canceled) return null;
  return result.assets[0];
}

export async function captureAndSavePhoto() {
  const asset = await takePhoto();
  if (!asset) return null;

  let latitude = null;
  let longitude = null;

  try {
    const coords = await getCurrentLocation();
    latitude = coords.latitude;
    longitude = coords.longitude;
  } catch {
    // GPS opcional
  }

  const id = savePhoto({ uri: asset.uri, latitude, longitude });
  return { id, uri: asset.uri, latitude, longitude, timestamp: new Date().toISOString() };
}

export async function saveToGallery(uri) {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== 'granted') throw new Error('Permiso de galería denegado');
  await MediaLibrary.saveToLibraryAsync(uri);
}