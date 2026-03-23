import * as Location from 'expo-location';
import { saveLocation } from './dbService';

export async function requestLocationPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLocation() {
  const granted = await requestLocationPermission();
  if (!granted) throw new Error('Permiso de ubicación denegado');

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
  };
}

export async function captureAndSaveLocation() {
  const coords = await getCurrentLocation();
  const id = saveLocation(coords);
  return { id, ...coords, timestamp: new Date().toISOString() };
}

export async function startLocationWatch(onUpdate) {
  const granted = await requestLocationPermission();
  if (!granted) throw new Error('Permiso de ubicación denegado');

  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 10,
    },
    (location) => {
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      };
      onUpdate(coords);
    }
  );

  return subscription;
}

export async function reverseGeocode(latitude, longitude) {
  try {
    const result = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (result.length > 0) {
      const r = result[0];
      return [r.street, r.city, r.region, r.country].filter(Boolean).join(', ');
    }
    return 'Ubicación desconocida';
  } catch {
    return 'No se pudo obtener la dirección';
  }
}