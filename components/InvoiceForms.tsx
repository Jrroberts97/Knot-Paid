import React, { useState, useEffect } from 'react';
import { StyleSheet, Modal, ScrollView, Alert, Pressable, Platform } from 'react-native';
import { View, Text } from '@/components/Themed';
import { LuxuryButton, PremiumInput } from './PremiumComponents';
import { DatabaseService, Category, Invoice, InvoicePayment } from '@/services/DatabaseService';

interface InvoiceFormProps {
  visible: boolean;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
  invoice?: Invoice;
}

export function InvoiceForm({ visible, categories, onClose, onSave, invoice }: InvoiceFormProps) {
  const [categoryId, setCategoryId] = useState(invoice?.category_id || '');
  const [vendor, setVendor] = useState(invoice?.vendor || '');
  const [amount, setAmount] = useState(invoice?.amount.toString() || '');
  const [dueDate, setDueDate] = useState(invoice?.due_date || new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState(invoice?.notes || '');
  const [fileUri, setFileUri] = useState(invoice?.file_uri || '');

  const handleSave = async () => {
    if (!categoryId || !vendor || !amount || !dueDate) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      const invoiceData: Invoice = {
        id: invoice?.id || Math.random().toString(36).substr(2, 9),
        category_id: categoryId,
        vendor,
        amount: parseFloat(amount),
        due_date: dueDate,
        status: invoice?.status || 'Pending',
        notes,
        file_uri: fileUri || null,
      };

      if (invoice) {
        await DatabaseService.updateInvoice(invoiceData);
      } else {
        await DatabaseService.addInvoice(invoiceData);
      }
      onSave();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save invoice.');
    }
  };

  const simulateFilePick = () => {
    // In a real app, use expo-document-picker
    const mockUri = `file:///app/storage/invoices/${vendor.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.pdf`;
    setFileUri(mockUri);
    Alert.alert('File Attached', 'Mock invoice file has been linked to this record.');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{invoice ? 'EDIT INVOICE' : 'ADD INVOICE'}</Text>
          <ScrollView>
            <Text style={styles.label}>SUPPLIER CATEGORY</Text>
            <View style={styles.picker}>
              {categories.map(cat => (
                <Text 
                  key={cat.id} 
                  style={categoryId === cat.id ? styles.pickerOptionActive : styles.pickerOption}
                  onPress={() => setCategoryId(cat.id)}
                >
                  {cat.name.toUpperCase()}
                </Text>
              ))}
            </View>

            <PremiumInput 
              label="VENDOR / SUPPLIER" 
              value={vendor} 
              onChangeText={setVendor} 
              placeholder="e.g. Grand Ballroom" 
            />

            <PremiumInput 
              label="TOTAL AMOUNT" 
              value={amount} 
              onChangeText={setAmount} 
              placeholder="0.00" 
              keyboardType="numeric"
            />

            <PremiumInput 
              label="DUE DATE (YYYY-MM-DD)" 
              value={dueDate} 
              onChangeText={setDueDate} 
              placeholder="2026-06-15" 
            />

            <PremiumInput 
              label="NOTES" 
              value={notes} 
              onChangeText={setNotes} 
              placeholder="Deposit paid..." 
              multiline
            />

            <View style={styles.fileSection}>
              <Text style={styles.label}>ATTACHMENT</Text>
              {fileUri ? (
                <View style={styles.fileInfo}>
                  <Text style={styles.fileUri} numberOfLines={1}>{fileUri}</Text>
                  <Pressable onPress={() => setFileUri('')}>
                    <Text style={styles.removeFile}>REMOVE</Text>
                  </Pressable>
                </View>
              ) : (
                <LuxuryButton 
                  title="ATTACH PDF / IMAGE" 
                  onPress={simulateFilePick} 
                  style={styles.fileButton}
                  textStyle={{ fontSize: 10 }}
                />
              )}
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

interface PaymentFormProps {
  visible: boolean;
  invoice: Invoice;
  onClose: () => void;
  onSave: () => void;
}

export function PaymentForm({ visible, invoice, onClose, onSave }: PaymentFormProps) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    if (!amount || !date) {
      Alert.alert('Error', 'Please fill in required fields.');
      return;
    }

    try {
      await DatabaseService.addPayment({
        id: Math.random().toString(36).substr(2, 9),
        invoice_id: invoice.id,
        amount: parseFloat(amount),
        date,
        notes,
      });
      onSave();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to log payment.');
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>LOG PAYMENT</Text>
          <Text style={styles.invoiceInfo}>For {invoice.vendor} (${invoice.amount.toLocaleString()})</Text>
          
          <PremiumInput 
            label="PAYMENT AMOUNT" 
            value={amount} 
            onChangeText={setAmount} 
            placeholder="0.00" 
            keyboardType="numeric"
          />

          <PremiumInput 
            label="PAYMENT DATE" 
            value={date} 
            onChangeText={setDate} 
            placeholder="2026-05-11" 
          />

          <PremiumInput 
            label="NOTES" 
            value={notes} 
            onChangeText={setNotes} 
            placeholder="Check #123..." 
          />

          <View style={styles.buttonRow}>
            <LuxuryButton title="SUBMIT" onPress={handleSave} style={{ flex: 1, marginRight: 10 }} />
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
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 18,
    color: '#001F3F',
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  invoiceInfo: {
    fontSize: 12,
    color: '#C5A021',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#C5A021',
    marginTop: 20,
    marginBottom: 10,
    fontWeight: 'bold',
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
  fileSection: {
    marginTop: 10,
    backgroundColor: 'transparent',
  },
  fileButton: {
    height: 40,
    backgroundColor: '#001F3F',
  },
  fileInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    padding: 10,
    borderRadius: 2,
  },
  fileUri: {
    fontSize: 10,
    color: '#777',
    flex: 1,
  },
  removeFile: {
    fontSize: 10,
    color: '#FF4136',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 30,
    backgroundColor: 'transparent',
  }
});
