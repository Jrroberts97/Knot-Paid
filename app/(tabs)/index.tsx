import { StyleSheet, ScrollView } from 'react-native';
import { Text, View } from '@/components/Themed';
import { RefinedStatCard, LuxuryButton } from '@/components/PremiumComponents';

export default function BudgetScreen() {
  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>THE BUDGET</Text>
        <Text style={styles.headerSubtitle}>Wedding Date: June 15, 2026</Text>
      </View>

      <View style={styles.investmentSection}>
        <Text style={styles.allocationText}>65% OF INVESTMENT ALLOCATED</Text>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarForeground, { width: '65%' }]} />
        </View>
        <Text style={styles.totalAmount}>$50,000.00</Text>
      </View>

      <View style={styles.statsContainer}>
        <RefinedStatCard title="TOTAL BUDGET" value="$50,000" />
        <RefinedStatCard title="TOTAL SPENT" value="$12,600" />
      </View>

      <View style={styles.actions}>
        <LuxuryButton title="ADD EXPENSE" onPress={() => {}} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#FFFDD0',
  },
  container: {
    paddingBottom: 40,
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
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: 4,
  },
  headerSubtitle: {
    color: '#FFFDD0',
    fontSize: 12,
    marginTop: 8,
    opacity: 0.8,
  },
  investmentSection: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  allocationText: {
    fontSize: 10,
    letterSpacing: 1,
    color: '#001F3F',
    marginBottom: 10,
  },
  progressBarBackground: {
    height: 2,
    width: '100%',
    backgroundColor: '#D1D1D1',
    marginBottom: 20,
  },
  progressBarForeground: {
    height: 2,
    backgroundColor: '#C5A021',
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '300',
    color: '#0F0F0F',
    marginVertical: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    backgroundColor: 'transparent',
  },
  actions: {
    marginTop: 30,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  }
});
