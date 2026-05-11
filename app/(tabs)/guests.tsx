import { StyleSheet, FlatList, Platform, ActivityIndicator, Pressable, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import { DatabaseService, Guest, SeatingTable } from '@/services/DatabaseService';
import { GuestForm } from '@/components/GuestForms';
import { LuxuryButton, PremiumInput } from '@/components/PremiumComponents';

export default function GuestsScreen() {
  const [loading, setLoading] = useState(true);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'CONFIRMED' | 'PENDING' | 'DECLINED'>('ALL');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | undefined>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DatabaseService.init();
      const g = await DatabaseService.getGuests();
      const t = await DatabaseService.getTables();
      setGuests(g);
      setTables(t);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGuest = (id: string) => {
    Alert.alert(
      'Delete Guest',
      'Are you sure you want to remove this guest?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await DatabaseService.deleteGuest(id);
            loadData();
          }
        }
      ]
    );
  };

  const filteredGuests = guests.filter(g => {
    const matchesFilter = filter === 'ALL' || g.status.toUpperCase() === filter;
    const matchesSearch = g.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: guests.length,
    confirmed: guests.filter(g => g.status === 'Confirmed').length,
    pending: guests.filter(g => g.status === 'Pending').length,
    declined: guests.filter(g => g.status === 'Declined').length,
  };

  const getReferralDiscount = (guestId: string) => {
    const referralCount = guests.filter(g => g.referred_by_id === guestId).length;
    return referralCount * 5; // 5% per referral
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
        <Text style={styles.headerTitle}>THE GUEST REGISTRY</Text>
        <Text style={styles.headerStats}>
          {stats.total} TOTAL | {stats.confirmed} CONFIRMED | {stats.pending} PENDING
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <PremiumInput 
          label="SEARCH GUESTS" 
          value={search} 
          onChangeText={setSearch} 
          placeholder="Find a guest..." 
        />
      </View>
      
      <View style={styles.filterBar}>
        <Text 
          style={filter === 'ALL' ? styles.filterItemActive : styles.filterItem}
          onPress={() => setFilter('ALL')}
        >
          ALL
        </Text>
        <View style={styles.filterDivider} />
        <Text 
          style={filter === 'CONFIRMED' ? styles.filterItemActive : styles.filterItem}
          onPress={() => setFilter('CONFIRMED')}
        >
          CONFIRMED
        </Text>
        <View style={styles.filterDivider} />
        <Text 
          style={filter === 'PENDING' ? styles.filterItemActive : styles.filterItem}
          onPress={() => setFilter('PENDING')}
        >
          PENDING
        </Text>
        <View style={styles.filterDivider} />
        <Text 
          style={filter === 'DECLINED' ? styles.filterItemActive : styles.filterItem}
          onPress={() => setFilter('DECLINED')}
        >
          DECLINED
        </Text>
      </View>

      <FlatList
        data={filteredGuests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable 
            style={styles.guestRow}
            onPress={() => { setEditingGuest(item); setShowForm(true); }}
            onLongPress={() => handleDeleteGuest(item.id)}
          >
            <View style={styles.guestInfo}>
              <Text style={styles.guestName}>{item.name}</Text>
              <Text style={styles.guestMetadata}>
                {item.table_id ? tables.find(t => t.id === item.table_id)?.name || 'Table' : 'Unassigned'} | {item.meal} | Plus-one: {item.plus_one ? 'Yes' : 'No'}
              </Text>
              {(item.marketing_consent || item.data_sharing_consent) && (
                <Text style={[styles.guestMetadata, { color: '#C5A021', fontSize: 9 }]}>
                  CONSENT GIVEN: {[item.marketing_consent ? 'MARKETING' : '', item.data_sharing_consent ? 'SHARING' : ''].filter(Boolean).join(' & ')}
                </Text>
              )}
              {getReferralDiscount(item.id) > 0 && (
                <Text style={[styles.guestMetadata, { color: '#C5A021', fontWeight: 'bold' }]}>
                  REFERRAL DISCOUNT: {getReferralDiscount(item.id)}%
                </Text>
              )}
            </View>
            <View style={styles.statusContainer}>
               {item.status === 'Confirmed' && <View style={styles.confirmedIndicator} />}
               <Text style={[
                 styles.statusText, 
                 item.status === 'Confirmed' && { color: '#C5A021', fontWeight: 'bold' }
               ]}>
                 {item.status}
               </Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No guests found matching your criteria.</Text>
          </View>
        }
      />

      <View style={styles.fabContainer}>
        <LuxuryButton title="ADD GUEST" onPress={() => { setEditingGuest(undefined); setShowForm(true); }} />
      </View>

      <GuestForm 
        visible={showForm} 
        tables={tables} 
        guest={editingGuest}
        onClose={() => setShowForm(false)} 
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
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: 'transparent',
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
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
    opacity: 0.3,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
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
    flex: 1,
  },
  guestName: {
    fontSize: 18,
    color: '#0F0F0F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  guestMetadata: {
    fontSize: 11,
    color: '#777',
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    marginLeft: 10,
  },
  statusText: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#001F3F',
  },
  confirmedIndicator: {
    width: 6,
    height: 6,
    backgroundColor: '#C5A021',
    transform: [{ rotate: '45deg' }],
    marginRight: 6,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  emptyText: {
    color: '#777',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: 'transparent',
  }
});
