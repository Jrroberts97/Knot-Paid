import { StyleSheet, FlatList, Platform } from 'react-native';
import { Text, View } from '@/components/Themed';

const GUESTS = [
  { id: '1', name: 'James Thompson', status: 'Confirmed', table: '04', meal: 'Vegan' },
  { id: '2', name: 'Sarah Miller', status: 'Pending', table: 'Unassigned', meal: 'Beef' },
  { id: '3', name: 'Michael Chen', status: 'Confirmed', table: '04', meal: 'Fish' },
];

export default function GuestsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>THE GUEST REGISTRY</Text>
      </View>
      
      <View style={styles.filterBar}>
        <Text style={styles.filterItemActive}>ALL</Text>
        <View style={styles.filterDivider} />
        <Text style={styles.filterItem}>CONFIRMED</Text>
        <View style={styles.filterDivider} />
        <Text style={styles.filterItem}>PENDING</Text>
      </View>

      <FlatList
        data={GUESTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.guestRow}>
            <View style={styles.guestInfo}>
              <Text style={styles.guestName}>{item.name}</Text>
              <Text style={styles.guestMetadata}>Table {item.table} | {item.meal}</Text>
            </View>
            <View style={styles.statusContainer}>
               {item.status === 'Confirmed' && <View style={styles.confirmedIndicator} />}
               <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDD0',
  },
  header: {
    backgroundColor: '#001F3F',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#C5A021',
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 4,
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: 'transparent',
  },
  filterItem: {
    fontSize: 10,
    color: '#001F3F',
    marginHorizontal: 10,
  },
  filterItemActive: {
    fontSize: 10,
    color: '#C5A021',
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
  filterDivider: {
    width: 1,
    height: 10,
    backgroundColor: '#C5A021',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E4E2',
    backgroundColor: 'transparent',
  },
  guestInfo: {
    backgroundColor: 'transparent',
  },
  guestName: {
    fontSize: 18,
    color: '#0F0F0F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  guestMetadata: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  statusText: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#001F3F',
  },
  confirmedIndicator: {
    width: 8,
    height: 8,
    backgroundColor: '#C5A021',
    transform: [{ rotate: '45deg' }],
    marginRight: 8,
  }
});
