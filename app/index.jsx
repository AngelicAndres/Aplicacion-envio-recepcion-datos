import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { getStats } from '../services/dbService';

export default function HomeScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({ locations: 0, photos: 0 });

  useEffect(() => {
    try {
      const s = getStats();
      setStats(s);
    } catch {
      setStats({ locations: 0, photos: 0 });
    }
  }, []);

  const cards = [
    {
      title: 'GPS',
      description: 'Registra y visualiza tu ubicación en tiempo real',
      color: '#0ea5e9',
      route: '/map',
      icon: 'location',
    },
    {
      title: 'Cámara',
      description: 'Toma fotos y guárdalas con coordenadas GPS',
      color: '#a78bfa',
      route: '/camera',
      icon: 'camera',
    },
    {
      title: 'Datos',
      description: 'Consulta todos los registros almacenados en SQLite',
      color: '#34d399',
      route: '/data',
      icon: 'server',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Mi App</Text>
        <Text style={styles.subtitle}>GPS · Cámara · SQLite</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.locations}</Text>
          <Text style={styles.statLabel}>Ubicaciones</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.photos}</Text>
          <Text style={styles.statLabel}>Fotos</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Módulos</Text>
      {cards.map((card) => (
        <TouchableOpacity
          key={card.route}
          style={styles.card}
          onPress={() => router.push(card.route)}
          activeOpacity={0.75}
        >
          <View style={[styles.cardIcon, { backgroundColor: card.color + '22' }]}>
            <Ionicons name={card.icon} size={22} color={card.color} />
          </View>
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: card.color }]}>{card.title}</Text>
            <Text style={styles.cardDescription}>{card.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#334155" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 28, marginTop: 8 },
  title: { fontSize: 32, fontWeight: '700', color: '#f1f5f9' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  statsRow: {
    flexDirection: 'row', backgroundColor: '#1e293b',
    borderRadius: 16, padding: 20, marginBottom: 28, alignItems: 'center',
  },
  statCard: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 36, fontWeight: '700', color: '#38bdf8' },
  statLabel: { fontSize: 12, color: '#64748b', marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: '#334155' },
  sectionTitle: { fontSize: 13, color: '#64748b', textTransform: 'uppercase', marginBottom: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b',
    borderRadius: 14, padding: 16, marginBottom: 12,
  },
  cardIcon: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardDescription: { fontSize: 13, color: '#64748b', marginTop: 2 },
});
