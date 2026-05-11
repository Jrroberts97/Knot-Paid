import { StyleSheet, FlatList, ActivityIndicator, Platform, Pressable, Alert, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import { DatabaseService, SeatingTable, Guest } from '@/services/DatabaseService';
import { TableForm } from '@/components/SeatingForms';
import { LuxuryButton } from '@/components/PremiumComponents';

export default function SeatingScreen() {
  const [loading, setLoading] = useState(true);
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [showTableForm, setShowTableForm] = useState(false);
  const [editingTable, setEditingTable] = useState<SeatingTable | undefined>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DatabaseService.init();
      const t = await DatabaseService.getTables();
      const g = await DatabaseService.getGuests();
      setTables(t);
      setGuests(g);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getGuestsForTable = (tableId: string) => {
    return guests.filter(g => g.table_id === tableId);
  };

  const unassignedGuests = guests.filter(g => !g.table_id && g.status === 'Confirmed');

  const handleDeleteTable = (id: string) => {
    Alert.alert(
      'Delete Table',
      'Are you sure you want to remove this table? Guests assigned to it will become unassigned.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            // First unassign guests
            const tableGuests = getGuestsForTable(id);
            for (const g of tableGuests) {
              await DatabaseService.updateGuest({ ...g, table_id: null });
            }
            await DatabaseService.deleteTable(id);
            loadData();
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#C5A021" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>THE SEATING PLAN</Text>
        <Text style={styles.headerStats}>
          {guests.filter(g => g.table_id).length} / {guests.filter(g => g.status === 'Confirmed').length} GUESTS SEATED
        </Text>
      </View>

      <FlatList
        data={tables}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TABLES</Text>
            <Pressable onPress={() => { setEditingTable(undefined); setShowTableForm(true); }}>
              <Text style={styles.addLink}>+ ADD TABLE</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const tableGuests = getGuestsForTable(item.id);
          const isFull = tableGuests.length >= item.capacity;
          
          return (
            <Pressable 
              style={styles.tableCard}
              onPress={() => { setEditingTable(item); setShowTableForm(true); }}
              onLongPress={() => handleDeleteTable(item.id)}
            >
              <View style={styles.tableHeader}>
                <Text style={styles.tableName}>{item.name}</Text>
                <Text style={[styles.tableCapacity, isFull && { color: '#FF4136' }]}>
                  {tableGuests.length} / {item.capacity}
                </Text>
              </View>
              <Text style={styles.tableHost}>Host: {item.host || 'None'}</Text>
              <View style={styles.guestList}>
                {tableGuests.map(g => (
                  <Text key={g.id} style={styles.guestName}>• {g.name}</Text>
                ))}
                {tableGuests.length === 0 && (
                  <Text style={styles.noGuests}>No guests assigned yet.</Text>
                )}
              </View>
            </Pressable>
          );
        }}
        ListFooterComponent={
          <View style={styles.unassignedSection}>
            <Text style={styles.sectionTitle}>UNASSIGNED CONFIRMED GUESTS ({unassignedGuests.length})</Text>
            <View style={styles.unassignedList}>
              {unassignedGuests.map(g => (
                <View key={g.id} style={styles.unassignedGuestRow}>
                  <Text style={styles.unassignedGuestName}>{g.name}</Text>
                  <Text style={styles.assignNote}>Tap Guest in 'Guests' tab to assign</Text>
                </View>
              ))}
              {unassignedGuests.length === 0 && (
                <Text style={styles.noGuests}>All confirmed guests are seated.</Text>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tables created yet.</Text>
          </View>
        }
      />

      <TableForm 
        visible={showTableForm} 
        table={editingTable}
        onClose={() => setShowTableForm(false)} 
        onSave={loadData} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFDD0',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFDD0',
  },
  header: {
    backgroundColor: '#001F3F',
    paddingTop: 60,
    paddingBottom: 25,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#C5A021',
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 4,
  },
  headerStats: {
    color: '#FFFDD0',
    fontSize: 10,
    marginTop: 10,
    opacity: 0.7,
    letterSpacing: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#001F3F',
    letterSpacing: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#D1D1D1',
    paddingBottom: 5,
  },
  addLink: {
    fontSize: 10,
    color: '#C5A021',
    fontWeight: 'bold',
  },
  tableCard: {
    backgroundColor: '#FFF',
    borderWidth: 0.5,
    borderColor: '#C5A021',
    borderRadius: 2,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  tableName: {
    fontSize: 22,
    color: '#001F3F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  tableCapacity: {
    fontSize: 12,
    color: '#777',
    fontWeight: '300',
  },
  tableHost: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#C5A021',
    letterSpacing: 1,
    marginBottom: 15,
  },
  guestList: {
    borderTopWidth: 0.5,
    borderTopColor: '#EEE',
    paddingTop: 10,
    backgroundColor: 'transparent',
  },
  guestName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  noGuests: {
    fontSize: 14,
    color: '#AAA',
    fontStyle: 'italic',
  },
  unassignedSection: {
    marginTop: 20,
    backgroundColor: 'transparent',
  },
  unassignedList: {
    marginTop: 15,
    backgroundColor: 'transparent',
  },
  unassignedGuestRow: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E4E2',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  unassignedGuestName: {
    fontSize: 14,
    color: '#0F0F0F',
  },
  assignNote: {
    fontSize: 8,
    color: '#AAA',
    textTransform: 'uppercase',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  emptyText: {
    color: '#777',
    fontStyle: 'italic',
  }
});
