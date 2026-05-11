import React, { useState } from 'react';
import { StyleSheet, Modal, ScrollView, Alert, Switch } from 'react-native';
import { View, Text } from '@/components/Themed';
import { LuxuryButton, PremiumInput } from './PremiumComponents';
import { DatabaseService, Guest, SeatingTable } from '@/services/DatabaseService';

interface GuestFormProps {
  visible: boolean;
  tables: SeatingTable[];
  onClose: () => void;
  onSave: () => void;
  guest?: Guest;
}

export function GuestForm({ visible, tables, onClose, onSave, guest }: GuestFormProps) {
  const [name, setName] = useState(guest?.name || '');
  const [status, setStatus] = useState<Guest['status']>(guest?.status || 'Pending');
  const [meal, setMeal] = useState(guest?.meal || '');
  const [plusOne, setPlusOne] = useState(guest?.plus_one || false);
  const [tableId, setTableId] = useState(guest?.table_id || '');
  const [marketingConsent, setMarketingConsent] = useState(guest?.marketing_consent || false);
  const [dataSharingConsent, setDataSharingConsent] = useState(guest?.data_sharing_consent || false);
  const [referralCodeUsed, setReferralCodeUsed] = useState('');

  const handleSave = async () => {
    if (!name || !status) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      let referredById = guest?.referred_by_id || null;
      if (referralCodeUsed && !guest) {
        const referrer = await DatabaseService.getGuestByReferralCode(referralCodeUsed.toUpperCase());
        if (referrer) {
          referredById = referrer.id;
        } else {
          Alert.alert('Invalid Code', 'The referral code entered does not exist.');
          return;
        }
      }

      const guestData: Guest = {
        id: guest?.id || Math.random().toString(36).substr(2, 9),
        name,
        status,
        meal,
        plus_one: plusOne,
        table_id: tableId || null,
        marketing_consent: marketingConsent,
        data_sharing_consent: dataSharingConsent,
        consent_timestamp: (marketingConsent !== guest?.marketing_consent || dataSharingConsent !== guest?.data_sharing_consent) 
          ? new Date().toISOString() 
          : guest?.consent_timestamp,
        referral_code: guest?.referral_code || '',
        referred_by_id: referredById,
      };

      if (guest) {
        await DatabaseService.updateGuest(guestData);
      } else {
        await DatabaseService.addGuest(guestData);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save guest.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{guest ? 'EDIT GUEST' : 'ADD GUEST'}</Text>
          <ScrollView>
            <PremiumInput 
              label="FULL NAME" 
              value={name} 
              onChangeText={setName} 
              placeholder="e.g. John Doe" 
            />
            
            <Text style={styles.label}>RSVP STATUS</Text>
            <View style={styles.picker}>
              {['Pending', 'Confirmed', 'Declined'].map(s => (
                <Text 
                  key={s} 
                  style={status === s ? styles.pickerOptionActive : styles.pickerOption}
                  onPress={() => setStatus(s as any)}
                >
                  {s.toUpperCase()}
                </Text>
              ))}
            </View>

            <PremiumInput 
              label="MEAL PREFERENCE" 
              value={meal} 
              onChangeText={setMeal} 
              placeholder="e.g. Vegan, Beef, etc." 
            />

            <View style={styles.switchRow}>
              <Text style={styles.label}>PLUS ONE?</Text>
              <Switch 
                value={plusOne} 
                onValueChange={setPlusOne} 
                trackColor={{ false: '#D1D1D1', true: '#C5A021' }}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>MARKETING CONSENT</Text>
              <Switch 
                value={marketingConsent} 
                onValueChange={setMarketingConsent} 
                trackColor={{ false: '#D1D1D1', true: '#C5A021' }}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>DATA SHARING CONSENT</Text>
              <Switch 
                value={dataSharingConsent} 
                onValueChange={setDataSharingConsent} 
                trackColor={{ false: '#D1D1D1', true: '#C5A021' }}
              />
            </View>

            {!guest && (
              <PremiumInput 
                label="REFERRAL CODE (OPTIONAL)" 
                value={referralCodeUsed} 
                onChangeText={setReferralCodeUsed} 
                placeholder="e.g. AB1234" 
                autoCapitalize="characters"
              />
            )}

            {guest?.referral_code && (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.label}>REFERRAL CODE</Text>
                <Text style={{ color: '#001F3F', fontSize: 14, fontWeight: 'bold' }}>{guest.referral_code}</Text>
              </View>
            )}

            <Text style={styles.label}>TABLE ASSIGNMENT</Text>
            <View style={styles.picker}>
              <Text 
                style={!tableId ? styles.pickerOptionActive : styles.pickerOption}
                onPress={() => setTableId('')}
              >
                UNASSIGNED
              </Text>
              {tables.map(tab => (
                <Text 
                  key={tab.id} 
                  style={tableId === tab.id ? styles.pickerOptionActive : styles.pickerOption}
                  onPress={() => setTableId(tab.id)}
                >
                  {tab.name.toUpperCase()}
                </Text>
              ))}
            </View>
          </ScrollView>
          <View style={styles.buttonRow}>
            <LuxuryButton title="SAVE" onPress={handleSave} style={{ flex: 1, marginRight: 10 }} />
            <LuxuryButton 
              title="CANCEL" 
              onPress={onClose} 
              style={{ flex: 1, backgroundColor: '#777' }} 
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,31,63,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFDD0',
    padding: 30,
    borderRadius: 2,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    color: '#001F3F',
    letterSpacing: 2,
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#C5A021',
    marginTop: 20,
    marginBottom: 10,
  },
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'transparent',
  },
  pickerOption: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#D1D1D1',
    marginRight: 10,
    marginBottom: 10,
    fontSize: 10,
    color: '#777',
  },
  pickerOptionActive: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#C5A021',
    backgroundColor: 'rgba(197,160,33,0.1)',
    marginRight: 10,
    marginBottom: 10,
    fontSize: 10,
    color: '#C5A021',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 30,
    backgroundColor: 'transparent',
  }
});
