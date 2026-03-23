import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  FlatList, Alert, ActivityIndicator, Dimensions,
} from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { captureAndSavePhoto, pickFromGallery, saveToGallery } from '../services/cameraService';
import { savePhoto, getPhotos, deletePhoto } from '../services/dbService';
import { getCurrentLocation } from '../services/locationService';

const { width } = Dimensions.get('window');
const THUMB = (width - 52) / 3;

export default function CameraScreen() {
  const [photos, setPhotos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadPhotos(); }, []);

  function loadPhotos() {
    setPhotos(getPhotos());
  }

  async function handleTakePhoto() {
    try {
      setLoading(true);
      const result = await captureAndSavePhoto();
      if (result) { setSelected(result); loadPhotos(); }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePickGallery() {
    try {
      setLoading(true);
      const asset = await pickFromGallery();
      if (!asset) return;

      let latitude = null, longitude = null;
      try {
        const coords = await getCurrentLocation();
        latitude = coords.latitude;
        longitude = coords.longitude;
      } catch { }

      const id = savePhoto({ uri: asset.uri, latitude, longitude });
      const saved = { id, uri: asset.uri, latitude, longitude, timestamp: new Date().toISOString() };
      setSelected(saved);
      loadPhotos();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id) {
    Alert.alert('Eliminar foto', '¿Eliminar este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: () => {
          deletePhoto(id);
          if (selected?.id === id) setSelected(null);
          loadPhotos();
        },
      },
    ]);
  }

  async function handleSaveGallery() {
    if (!selected) return;
    try {
      await saveToGallery(selected.uri);
      Alert.alert('Guardado', 'Foto guardada en tu galería');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleString('es-MX', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.preview}>
        {selected ? (
          <Image source={{ uri: selected.uri }} style={styles.previewImg} resizeMode="cover" />
        ) : (
          <View style={styles.previewEmpty}>
            <Ionicons name="camera-outline" size={48} color="#334155" />
            <Text style={styles.previewHint}>Sin foto seleccionada</Text>
          </View>
        )}
        {selected && (
          <View style={styles.previewOverlay}>
            <Text style={styles.overlayCoordsText}>
              {selected.latitude
                ? `${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}`
                : 'Sin coordenadas GPS'}
            </Text>
            <Text style={styles.overlayDate}>{formatDate(selected.timestamp)}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleTakePhoto} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <>
                <Ionicons name="camera" size={16} color="#fff" />
                <Text style={styles.btnText}>Tomar foto</Text>
              </>}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={handlePickGallery} disabled={loading}>
          <Ionicons name="images" size={16} color="#fff" />
          <Text style={styles.btnText}>Galería</Text>
        </TouchableOpacity>

        {selected && (
          <TouchableOpacity style={[styles.btn, styles.btnGreen]} onPress={handleSaveGallery}>
            <Ionicons name="download" size={16} color="#fff" />
            <Text style={styles.btnText}>Guardar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.gridHeader}>
        <Text style={styles.gridTitle}>Fotos guardadas ({photos.length})</Text>
      </View>

      <FlatList
        data={photos}
        keyExtractor={(item) => String(item.id)}
        numColumns={3}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={40} color="#334155" />
            <Text style={styles.empty}>Sin fotos registradas</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setSelected(item)}
            onLongPress={() => handleDelete(item.id)}
            style={[styles.thumb, selected?.id === item.id && styles.thumbActive]}
          >
            <Image source={{ uri: item.uri }} style={styles.thumbImg} />
            {item.latitude && (
              <View style={styles.thumbGps}>
                <Ionicons name="location" size={10} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        )}
      />
      <Text style={styles.hint}>Toca para ver · Mantén para eliminar</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  preview: { height: 220, backgroundColor: '#1e293b' },
  previewImg: { width: '100%', height: '100%' },
  previewEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  previewHint: { color: '#475569', fontSize: 13 },
  previewOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)', padding: 8,
  },
  overlayCoordsText: { color: '#38bdf8', fontSize: 12, fontWeight: '600' },
  overlayDate: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8, padding: 12 },
  btn: {
    flex: 1, paddingVertical: 11, borderRadius: 10,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  btnPrimary: { backgroundColor: '#7c3aed' },
  btnSecondary: { backgroundColor: '#334155' },
  btnGreen: { backgroundColor: '#059669' },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  gridHeader: { paddingHorizontal: 16, paddingBottom: 6 },
  gridTitle: { color: '#64748b', fontSize: 12, textTransform: 'uppercase' },
  grid: { paddingHorizontal: 12, paddingBottom: 20 },
  thumb: {
    width: THUMB, height: THUMB, margin: 2,
    borderRadius: 8, overflow: 'hidden', backgroundColor: '#1e293b',
  },
  thumbActive: { borderWidth: 2, borderColor: '#7c3aed' },
  thumbImg: { width: '100%', height: '100%' },
  thumbGps: {
    position: 'absolute', top: 4, right: 4,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#0ea5e9', alignItems: 'center', justifyContent: 'center',
  },
  emptyContainer: { alignItems: 'center', marginTop: 20, gap: 8 },
  empty: { color: '#475569', textAlign: 'center' },
  hint: { color: '#334155', textAlign: 'center', fontSize: 11, paddingBottom: 8 },
});
