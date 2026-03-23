import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from '../services/dbService';

export default function RootLayout() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#e2e8f0',
          headerTitleStyle: { fontWeight: '600' },
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopColor: '#1e293b',
          },
          tabBarActiveTintColor: '#38bdf8',
          tabBarInactiveTintColor: '#64748b',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Inicio',
            tabBarLabel: 'Inicio',
            tabBarIcon: ({ color }) => <TabIcon symbol="⊙" color={color} />,
          }}
        />
        <Tabs.Screen
          name="map"
          options={{
            title: 'GPS',
            tabBarLabel: 'GPS',
            tabBarIcon: ({ color }) => <TabIcon symbol="◎" color={color} />,
          }}
        />
        <Tabs.Screen
          name="camera"
          options={{
            title: 'Cámara',
            tabBarLabel: 'Cámara',
            tabBarIcon: ({ color }) => <TabIcon symbol="⊡" color={color} />,
          }}
        />
        <Tabs.Screen
          name="data"
          options={{
            title: 'Datos',
            tabBarLabel: 'Datos',
            tabBarIcon: ({ color }) => <TabIcon symbol="≡" color={color} />,
          }}
        />
      </Tabs>
    </>
  );
}

function TabIcon({ symbol, color }) {
  const { Text } = require('react-native');
  return <Text style={{ color, fontSize: 18 }}>{symbol}</Text>;
}
