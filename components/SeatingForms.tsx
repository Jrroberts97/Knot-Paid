import React, { useState } from 'react';
import { StyleSheet, Modal, ScrollView, Alert } from 'react-native';
import { View, Text } from '@/components/Themed';
import { LuxuryButton, PremiumInput } from './PremiumComponents';
import { DatabaseService, SeatingTable } from '@/services/DatabaseService';

interface TableFormProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  table?: SeatingTable;
}

export function TableForm({ visible, onClose, onSave, table }: TableFormProps) {
  const [name, setName] = useState(table?.name || '');
  const [capacity, setCapacity] = useState(table?.capacity?.toString() || '8');
  const [host, setHost] = useState(table?.host || '');

  const handleSave = async () => {
    if (!name || !capacity) {
      Alert.alert('Error', 'Please fill in name and capacity.');
      return;
    }

    try {
      const tableData: SeatingTable = {
        id: table?.id || Math.random().toString(36).substr(2, 9),
        name,
        capacity: parseInt(capacity),
        host,
      };

      if (table) {
        await DatabaseService.updateTable(tableData);
      } else {
        await DatabaseService.addTable(tableData);
      }
      onSave();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save table.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{table ? 'EDIT TABLE' : 'ADD TABLE'}</Text>
          <ScrollView>
            <PremiumInput 
              label="TABLE NAME / NUMBER" 
              value={name} 
              onChangeText={setName} 
              placeholder="e.g. Table 01" 
            />
            
            <PremiumInput 
              label="CAPACITY" 
              value={capacity} 
              onChangeText={setCapacity} 
              placeholder="e.g. 8" 
            />

            <PremiumInput 
              label="TABLE HOST" 
              value={host} 
              onChangeText={setHost} 
              placeholder="e.g. Bride's Family" 
            />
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
  },
  modalTitle: {
    fontSize: 20,
    color: '#001F3F',
    letterSpacing: 2,
    marginBottom: 20,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 30,
    backgroundColor: 'transparent',
  }
});
