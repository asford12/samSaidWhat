import { Tabs } from 'expo-router';
import { Text } from 'react-native';

function TabBarIcon({ name }: { name: string }) {
  return <Text style={{ fontSize: 24 }}>{name}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#007AFF',
      }}
    >
      <Tabs.Screen
        name="quotes"
        options={{
          title: 'Quotes',
          tabBarIcon: ({ color }) => <TabBarIcon name="💬" />,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: 'Groups',
          tabBarIcon: ({ color }) => <TabBarIcon name="👥" />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notifications',
          tabBarIcon: ({ color }) => <TabBarIcon name="🔔" />,
        }}
      />
      <Tabs.Screen
        name="add-quote"
        options={{
          title: 'Add Quote',
          tabBarIcon: ({ color }) => <TabBarIcon name="➕" />,
        }}
      />
    </Tabs>
  );
}
