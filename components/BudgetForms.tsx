import React, { useState } from 'react';
import { StyleSheet, Modal, ScrollView, Alert } from 'react-native';
import { View, Text } from '@/components/Themed';
import { LuxuryButton, PremiumInput } from './PremiumComponents';
import { DatabaseService, Category, Expense } from '@/services/DatabaseService';

interface ExpenseFormProps {
  visible: boolean;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
  expense?: Expense;
}

export function ExpenseForm({ visible, categories, onClose, onSave, expense }: ExpenseFormProps) {
  const [vendor, setVendor] = useState(expense?.vendor || '');
  const [amount, setAmount] = useState(expense?.amount?.toString() || '');
  const [categoryId, setCategoryId] = useState(expense?.category_id || categories[0]?.id || '');
  const [notes, setNotes] = useState(expense?.notes || '');

  const handleSave = async () => {
    if (!vendor || !amount || !categoryId) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      const expenseData: Expense = {
        id: expense?.id || Math.random().toString(36).substr(2, 9),
        vendor,
        amount: parseFloat(amount),
        category_id: categoryId,
        date: expense?.date || new Date().toISOString().split('T')[0],
        notes,
      };

      if (expense) {
        await DatabaseService.updateExpense(expenseData);
      } else {
        await DatabaseService.addExpense(expenseData);
      }
      onSave();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save expense.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{expense ? 'EDIT EXPENSE' : 'ADD EXPENSE'}</Text>
          <ScrollView>
            <PremiumInput 
              label="VENDOR NAME" 
              value={vendor} 
              onChangeText={setVendor} 
              placeholder="e.g. Grand Ballroom" 
            />
            <PremiumInput 
              label="AMOUNT" 
              value={amount} 
              onChangeText={setAmount} 
              placeholder="e.g. 5000" 
            />
            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.categoryPicker}>
              {categories.map(cat => (
                <Text 
                  key={cat.id} 
                  style={categoryId === cat.id ? styles.categoryOptionActive : styles.categoryOption}
                  onPress={() => setCategoryId(cat.id)}
                >
                  {cat.name}
                </Text>
              ))}
            </View>
            <PremiumInput 
              label="NOTES" 
              value={notes} 
              onChangeText={setNotes} 
              placeholder="Optional notes" 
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
  label: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#C5A021',
    marginTop: 20,
    marginBottom: 10,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'transparent',
  },
  categoryOption: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#D1D1D1',
    marginRight: 10,
    marginBottom: 10,
    fontSize: 12,
    color: '#777',
  },
  categoryOptionActive: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#C5A021',
    backgroundColor: 'rgba(197,160,33,0.1)',
    marginRight: 10,
    marginBottom: 10,
    fontSize: 12,
    color: '#C5A021',
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 30,
    backgroundColor: 'transparent',
  }
});
