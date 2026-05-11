import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

export default function GuestsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Guest List</Text>
      <View style={styles.separator} lightColor="#eee" darkColor="rgba(255,255,255,0.1)" />
      <Text>Placeholder for Guest List Management</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
});
