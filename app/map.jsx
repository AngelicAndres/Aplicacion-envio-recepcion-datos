import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  captureAndSaveLocation, startLocationWatch, reverseGeocode,
} from '../services/locationService';
import { getLocations, clearLocations } from '../services/dbService';

export default function MapScreen() {
  const [location, setLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [address, setAddress] = useState('');
  const [watching, setWatching] = useState(false);
  const [loading, setLoading] = useState(false);
  const watchRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    loadLocations();
    return () => watchRef.current?.remove();
  }, []);

  function loadLocations() {
    const rows = getLocations();
    setLocations(rows);
    if (rows.length > 0) {
      setLocation({ latitude: rows[0].latitude, longitude: rows[0].longitude });
    }
  }

  async function handleCapture() {
    try {
      setLoading(true);
      const result = await captureAndSaveLocation();
      setLocation({ latitude: result.latitude, longitude: result.longitude });
      const addr = await reverseGeocode(result.latitude, result.longitude);
      setAddress(addr);
      loadLocations();
      mapRef.current?.animateToRegion({
        latitude: result.latitude,
        longitude: result.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleWatch() {
    if (watching) {
      watchRef.current?.remove();
      setWatching(false);
    } else {
      try {
        const sub = await startLocationWatch((coords) => {
          setLocation(coords);
          loadLocations();
        });
        watchRef.current = sub;
        setWatching(true);
      } catch (e) {
        Alert.alert('Error', e.message);
      }
    }
  }

  function handleClear() {
    Alert.alert('Borrar historial', '¿Eliminar todos los registros?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar', style: 'destructive',
        onPress: () => { clearLocations(); loadLocations(); setAddress(''); },
      },
    ]);
  }

  const region = location
    ? { ...location, latitudeDelta: 0.015, longitudeDelta: 0.015 }
    : { latitude: 20.6597, longitude: -103.3496, latitudeDelta: 5, longitudeDelta: 5 };

  const polylineCoords = [...locations]
    .reverse()
    .map((l) => ({ latitude: l.latitude, longitude: l.longitude }));

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={styles.map} region={region}>
        {locations.map((loc, i) => (
          <Marker
            key={loc.id}
            coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
            pinColor={i === 0 ? '#38bdf8' : '#64748b'}
            title={`#${loc.id}`}
            description={new Date(loc.timestamp).toLocaleString('es-MX')}
          />
        ))}
        {polylineCoords.length > 1 && (
          <Polyline coordinates={polylineCoords} strokeColor="#38bdf8" strokeWidth={2} />
        )}
      </MapView>

      <View style={styles.panel}>
        {location ? (
          <View style={styles.coordsRow}>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>LAT</Text>
              <Text style={styles.coordValue}>{location.latitude.toFixed(6)}</Text>
            </View>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>LNG</Text>
              <Text style={styles.coordValue}>{location.longitude.toFixed(6)}</Text>
            </View>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>REGISTROS</Text>
              <Text style={styles.coordValue}>{locations.length}</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.hint}>Presiona "Capturar" para obtener tu ubicación</Text>
        )}

        {address ? <Text style={styles.address}>{address}</Text> : null}

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary, loading && styles.btnDisabled]}
            onPress={handleCapture}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <>
                  <Ionicons name="locate" size={16} color="#fff" />
                  <Text style={styles.btnText}>Capturar</Text>
                </>}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, watching ? styles.btnWarning : styles.btnSecondary]}
            onPress={toggleWatch}
          >
            <Ionicons name={watching ? 'stop' : 'play'} size={16} color="#fff" />
            <Text style={styles.btnText}>{watching ? 'Detener' : 'Seguir'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btn, styles.btnDanger]} onPress={handleClear}>
            <Ionicons name="trash" size={16} color="#fff" />
            <Text style={styles.btnText}>Limpiar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  map: { flex: 1 },
  panel: { backgroundColor: '#0f172a', padding: 16, paddingBottom: 8 },
  coordsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  coordBox: {
    flex: 1, backgroundColor: '#1e293b', borderRadius: 10,
    padding: 10, alignItems: 'center',
  },
  coordLabel: { fontSize: 10, color: '#64748b', textTransform: 'uppercase' },
  coordValue: { fontSize: 13, color: '#38bdf8', fontWeight: '600', marginTop: 2 },
  hint: { color: '#64748b', textAlign: 'center', marginVertical: 12, fontSize: 13 },
  address: { color: '#94a3b8', fontSize: 12, textAlign: 'center', marginBottom: 8 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  btn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  btnPrimary: { backgroundColor: '#0ea5e9' },
  btnSecondary: { backgroundColor: '#334155' },
  btnWarning: { backgroundColor: '#d97706' },
  btnDanger: { backgroundColor: '#dc2626' },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
