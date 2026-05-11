import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
  focused: boolean;
}) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' }}>
      <FontAwesome size={24} style={{ marginBottom: -3 }} name={props.name} color={props.color} />
      {props.focused && (
        <View 
          style={{ 
            width: 4, 
            height: 4, 
            borderRadius: 2, 
            backgroundColor: '#C5A021', 
            marginTop: 4 
          }} 
        />
      )}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#C5A021',
        tabBarInactiveTintColor: '#D1D1D1',
        headerShown: useClientOnlyValue(false, true),
        tabBarStyle: {
          backgroundColor: '#001F3F',
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          textTransform: 'uppercase',
          fontWeight: '300',
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Budget',
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="money" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="guests"
        options={{
          title: 'Guests',
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="users" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="seating"
        options={{
          title: 'Seating',
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="table" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="cog" color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
