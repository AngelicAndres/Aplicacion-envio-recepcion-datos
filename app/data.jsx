import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, Image, Alert,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getLocations, getPhotos, clearLocations, clearPhotos, getStats } from '../services/dbService';

const TABS = [
  { label: 'Resumen', icon: 'grid-outline' },
  { label: 'Ubicaciones', icon: 'location-outline' },
  { label: 'Fotos', icon: 'images-outline' },
];

export default function DataScreen() {
  const [tab, setTab] = useState(0);
  const [locations, setLocations] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [stats, setStats] = useState({ locations: 0, photos: 0 });

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  function loadAll() {
    setLocations(getLocations());
    setPhotos(getPhotos());
    setStats(getStats());
  }

  function confirmClear(type) {
    Alert.alert('Limpiar tabla', `¿Eliminar todos los registros de ${type === 'locations' ? 'ubicaciones' : 'fotos'}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: () => {
          if (type === 'locations') clearLocations();
          else clearPhotos();
          loadAll();
        },
      },
    ]);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleString('es-MX', {
      day: '2-digit', month: 'short', year: '2-digit',
      hour: '2-digit', minute: '2-digit',
    });
  }

  const Summary = () => (
    <ScrollView contentContainerStyle={styles.summaryContent}>
      <Text style={styles.sectionLabel}>Base de datos SQLite</Text>
      <Text style={styles.dbPath}>miapp.db  (almacenamiento local)</Text>

      <View style={styles.tableCard}>
        <View style={styles.tableCardHeader}>
          <Ionicons name="location" size={16} color="#0ea5e9" />
          <Text style={styles.tableCardTitle}>Tabla: locations</Text>
        </View>
        <Row label="Registros" value={stats.locations} />
        <Row label="Columnas" value="id, latitude, longitude, accuracy, timestamp" mono />
        {locations[0] && (
          <>
            <Row label="Último registro" value={formatDate(locations[0].timestamp)} />
            <Row label="Coordenadas" value={`${locations[0].latitude.toFixed(5)}, ${locations[0].longitude.toFixed(5)}`} mono />
          </>
        )}
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableCardHeader}>
          <Ionicons name="camera" size={16} color="#a78bfa" />
          <Text style={styles.tableCardTitle}>Tabla: photos</Text>
        </View>
        <Row label="Registros" value={stats.photos} />
        <Row label="Columnas" value="id, uri, latitude, longitude, timestamp" mono />
        {photos[0] && <Row label="Último registro" value={formatDate(photos[0].timestamp)} />}
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableCardHeader}>
          <Ionicons name="code-slash" size={16} color="#34d399" />
          <Text style={styles.tableCardTitle}>Esquema SQL</Text>
        </View>
        <Text style={styles.sqlBlock}>{SQL_SCHEMA}</Text>
      </View>
    </ScrollView>
  );

  const LocationsTab = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabHeaderText}>{locations.length} registros</Text>
        <TouchableOpacity style={styles.clearBtnRow} onPress={() => confirmClear('locations')}>
          <Ionicons name="trash-outline" size={14} color="#dc2626" />
          <Text style={styles.clearBtn}>Limpiar tabla</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tableHead}>
        {['ID', 'Latitud', 'Longitud', 'Fecha'].map((h) => (
          <Text key={h} style={[styles.th, h === 'Fecha' && { flex: 2 }]}>{h}</Text>
        ))}
      </View>
      <FlatList
        data={locations}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={36} color="#334155" />
            <Text style={styles.empty}>Sin registros</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={[styles.tableRow, index % 2 === 0 && styles.tableRowAlt]}>
            <Text style={styles.td}>{item.id}</Text>
            <Text style={styles.td}>{item.latitude.toFixed(5)}</Text>
            <Text style={styles.td}>{item.longitude.toFixed(5)}</Text>
            <Text style={[styles.td, { flex: 2, fontSize: 11 }]}>{formatDate(item.timestamp)}</Text>
          </View>
        )}
      />
    </View>
  );

  const PhotosTab = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabHeaderText}>{photos.length} registros</Text>
        <TouchableOpacity style={styles.clearBtnRow} onPress={() => confirmClear('photos')}>
          <Ionicons name="trash-outline" size={14} color="#dc2626" />
          <Text style={styles.clearBtn}>Limpiar tabla</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={photos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={36} color="#334155" />
            <Text style={styles.empty}>Sin registros</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.photoRow}>
            <Image source={{ uri: item.uri }} style={styles.photoThumb} />
            <View style={styles.photoInfo}>
              <Text style={styles.photoId}>ID: {item.id}</Text>
              <Text style={styles.photoDate}>{formatDate(item.timestamp)}</Text>
              {item.latitude
                ? (
                  <View style={styles.photoCoordsRow}>
                    <Ionicons name="location" size={11} color="#38bdf8" />
                    <Text style={styles.photoCoords}>{item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}</Text>
                  </View>
                )
                : (
                  <View style={styles.photoCoordsRow}>
                    <Ionicons name="location-outline" size={11} color="#475569" />
                    <Text style={styles.photoNoGps}>Sin GPS</Text>
                  </View>
                )}
            </View>
          </View>
        )}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {TABS.map((t, i) => (
          <TouchableOpacity
            key={t.label}
            style={[styles.tabBtn, tab === i && styles.tabBtnActive]}
            onPress={() => setTab(i)}
          >
            <Ionicons name={t.icon} size={16} color={tab === i ? '#38bdf8' : '#64748b'} />
            <Text style={[styles.tabBtnText, tab === i && styles.tabBtnTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 0 && <Summary />}
      {tab === 1 && <LocationsTab />}
      {tab === 2 && <PhotosTab />}
    </View>
  );
}

function Row({ label, value, mono }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, mono && styles.mono]}>{String(value)}</Text>
    </View>
  );
}

const SQL_SCHEMA = `CREATE TABLE locations (
  id        INTEGER PRIMARY KEY,
  latitude  REAL NOT NULL,
  longitude REAL NOT NULL,
  accuracy  REAL,
  timestamp TEXT NOT NULL
);

CREATE TABLE photos (
  id        INTEGER PRIMARY KEY,
  uri       TEXT NOT NULL,
  latitude  REAL,
  longitude REAL,
  timestamp TEXT NOT NULL
);`;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  tabs: { flexDirection: 'row', backgroundColor: '#1e293b', padding: 6, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 },
  tabBtnActive: { backgroundColor: '#0f172a' },
  tabBtnText: { color: '#64748b', fontWeight: '500', fontSize: 12 },
  tabBtnTextActive: { color: '#38bdf8' },
  summaryContent: { padding: 16, gap: 12 },
  sectionLabel: { color: '#64748b', fontSize: 12, textTransform: 'uppercase' },
  dbPath: { color: '#38bdf8', fontFamily: 'monospace', fontSize: 13 },
  tableCard: { backgroundColor: '#1e293b', borderRadius: 12, padding: 14, gap: 8 },
  tableCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  tableCardTitle: { color: '#94a3b8', fontWeight: '600', fontSize: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { color: '#64748b', fontSize: 12, flex: 1 },
  rowValue: { color: '#e2e8f0', fontSize: 12, flex: 2, textAlign: 'right' },
  mono: { fontFamily: 'monospace', color: '#7dd3fc' },
  sqlBlock: { fontFamily: 'monospace', fontSize: 11, color: '#7dd3fc', lineHeight: 18 },
  tabHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  tabHeaderText: { color: '#64748b', fontSize: 12 },
  clearBtnRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearBtn: { color: '#dc2626', fontSize: 12, fontWeight: '600' },
  tableHead: { flexDirection: 'row', backgroundColor: '#1e293b', paddingHorizontal: 16, paddingVertical: 8 },
  th: { flex: 1, color: '#475569', fontSize: 11, textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  tableRowAlt: { backgroundColor: '#0f1f33' },
  td: { flex: 1, color: '#94a3b8', fontSize: 12, fontFamily: 'monospace' },
  emptyContainer: { alignItems: 'center', marginTop: 40, gap: 8 },
  empty: { color: '#475569', textAlign: 'center' },
  photoRow: { flexDirection: 'row', backgroundColor: '#1e293b', borderRadius: 10, marginBottom: 8, overflow: 'hidden' },
  photoThumb: { width: 80, height: 80 },
  photoInfo: { flex: 1, padding: 10, gap: 4 },
  photoId: { color: '#64748b', fontSize: 11 },
  photoDate: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
  photoCoordsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  photoCoords: { color: '#38bdf8', fontSize: 11, fontFamily: 'monospace' },
  photoNoGps: { color: '#475569', fontSize: 11 },
});
