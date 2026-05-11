import React from 'react';
import { TouchableOpacity, StyleSheet, TextInput, Platform } from 'react-native';
import { Text, View, useThemeColor } from './Themed';

export function LuxuryButton({ title, onPress, style }: { title: string, onPress: () => void, style?: any }) {
  const backgroundColor = '#001F3F'; // Midnight Navy
  
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.luxuryButton, { backgroundColor }, style]}
    >
      <Text style={styles.luxuryButtonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function PremiumInput({ label, value, onChangeText, placeholder }: { label: string, value: string, onChangeText: (t: string) => void, placeholder?: string }) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.premiumInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#D1D1D1"
      />
    </View>
  );
}

export function RefinedStatCard({ title, value, style }: { title: string, value: string, style?: any }) {
  return (
    <View style={[styles.statCard, style]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  luxuryButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  luxuryButtonText: {
    color: '#C5A021', // Polished Gold
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inputContainer: {
    marginVertical: 10,
    width: '100%',
    backgroundColor: 'transparent',
  },
  inputLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#C5A021',
    marginBottom: 4,
  },
  premiumInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#C5A021',
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F0F0F',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: '#D1D1D1',
    padding: 20,
    borderRadius: 4,
    margin: 10,
    minWidth: 150,
  },
  statTitle: {
    fontSize: 11,
    textTransform: 'uppercase',
    color: '#001F3F',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#C5A021',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
});
