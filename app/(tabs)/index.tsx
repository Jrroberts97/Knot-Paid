import { StyleSheet, ScrollView, ActivityIndicator, Platform, Pressable, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import { RefinedStatCard, LuxuryButton } from '@/components/PremiumComponents';
import { DatabaseService, Category, BudgetSettings, Expense } from '@/services/DatabaseService';
import { ExpenseForm } from '@/components/BudgetForms';

export default function BudgetScreen() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<BudgetSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DatabaseService.init();
      const s = await DatabaseService.getBudgetSettings();
      const c = await DatabaseService.getCategories();
      const e = await DatabaseService.getExpenses();
      setSettings(s);
      setCategories(c);
      setExpenses(e);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const allocationPercent = settings ? Math.round((totalSpent / settings.total_budget) * 100) : 0;

  const getSpentForCategory = (categoryId: string) => {
    return expenses
      .filter(exp => exp.category_id === categoryId)
      .reduce((sum, exp) => sum + exp.amount, 0);
  };

  const handleDeleteExpense = (id: string) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await DatabaseService.deleteExpense(id);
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
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>THE BUDGET</Text>
        <Text style={styles.headerSubtitle}>Wedding Date: June 15, 2026</Text>
      </View>

      <View style={styles.investmentSection}>
        <Text style={styles.allocationText}>{allocationPercent}% OF INVESTMENT ALLOCATED</Text>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarForeground, { width: `${Math.min(allocationPercent, 100)}%` }]} />
        </View>
        <Text style={styles.totalAmount}>${settings?.total_budget.toLocaleString()}</Text>
      </View>

      <View style={styles.statsContainer}>
        <RefinedStatCard title="TOTAL BUDGET" value={`$${settings?.total_budget.toLocaleString()}`} />
        <RefinedStatCard title="TOTAL SPENT" value={`$${totalSpent.toLocaleString()}`} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>CATEGORIES</Text>
        {categories.map(cat => {
          const spent = getSpentForCategory(cat.id);
          const percent = Math.round((spent / cat.budgeted_amount) * 100);
          return (
            <View key={cat.id} style={styles.categoryRow}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryAmount}>
                  ${spent.toLocaleString()} / ${cat.budgeted_amount.toLocaleString()}
                </Text>
              </View>
              <View style={styles.categoryProgress}>
                <View style={styles.catProgressBg}>
                  <View style={[styles.catProgressFg, { width: `${Math.min(percent, 100)}%`, backgroundColor: percent > 100 ? '#FF4136' : '#C5A021' }]} />
                </View>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>RECENT EXPENSES</Text>
        {expenses.map(exp => (
          <Pressable 
            key={exp.id} 
            style={styles.expenseRow}
            onPress={() => { setEditingExpense(exp); setShowExpenseForm(true); }}
            onLongPress={() => handleDeleteExpense(exp.id)}
          >
            <View>
              <Text style={styles.expenseVendor}>{exp.vendor}</Text>
              <Text style={styles.expenseDate}>{exp.date}</Text>
            </View>
            <Text style={styles.expenseAmount}>-${exp.amount.toLocaleString()}</Text>
          </Pressable>
        ))}
        {expenses.length === 0 && <Text style={styles.emptyText}>No expenses logged yet.</Text>}
      </View>

      <View style={styles.actions}>
        <LuxuryButton title="ADD EXPENSE" onPress={() => { setEditingExpense(undefined); setShowExpenseForm(true); }} />
      </View>

      <ExpenseForm 
        visible={showExpenseForm} 
        categories={categories} 
        expense={editingExpense}
        onClose={() => setShowExpenseForm(false)} 
        onSave={loadData} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFDD0',
  },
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
    marginBottom: 20,
  },
  section: {
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#001F3F',
    letterSpacing: 2,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#D1D1D1',
    paddingBottom: 5,
  },
  categoryRow: {
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  categoryName: {
    fontSize: 16,
    color: '#0F0F0F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  categoryAmount: {
    fontSize: 12,
    color: '#777',
  },
  categoryProgress: {
    backgroundColor: 'transparent',
  },
  catProgressBg: {
    height: 1,
    backgroundColor: '#E5E4E2',
    width: '100%',
  },
  catProgressFg: {
    height: 1,
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E4E2',
    backgroundColor: 'transparent',
  },
  expenseVendor: {
    fontSize: 16,
    color: '#0F0F0F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  expenseDate: {
    fontSize: 10,
    color: '#AAA',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 16,
    color: '#001F3F',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#777',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 10,
  },
  actions: {
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  }
});
