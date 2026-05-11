import { StyleSheet, ScrollView, ActivityIndicator, Platform, Pressable, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import { RefinedStatCard, LuxuryButton } from '@/components/PremiumComponents';
import { DatabaseService, Category, BudgetSettings, Expense, Invoice } from '@/services/DatabaseService';
import { ExpenseForm } from '@/components/BudgetForms';
import { InvoiceForm, PaymentForm } from '@/components/InvoiceForms';

export default function BudgetScreen() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<BudgetSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [invoiceSummaries, setInvoiceSummaries] = useState<any[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>(undefined);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DatabaseService.init();
      const s = await DatabaseService.getBudgetSettings();
      const c = await DatabaseService.getCategories();
      const e = await DatabaseService.getExpenses();
      const i = await DatabaseService.getInvoices();
      const summaries = await DatabaseService.getInvoiceSummaries();
      setSettings(s);
      setCategories(c);
      setExpenses(e);
      setInvoices(i);
      setInvoiceSummaries(summaries);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalOutstanding = invoiceSummaries.reduce((sum, item) => sum + item.remaining_balance, 0);
  const allocationPercent = settings ? Math.round(((totalSpent + totalOutstanding) / settings.total_budget) * 100) : 0;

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
        <RefinedStatCard title="TOTAL BUDGET" value={`${settings?.total_budget.toLocaleString()}`} />
        <RefinedStatCard title="TOTAL SPENT" value={`${totalSpent.toLocaleString()}`} />
        <RefinedStatCard title="OUTSTANDING" value={`${totalOutstanding.toLocaleString()}`} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>SUPPLIER BALANCES</Text>
        {invoiceSummaries.map((item, index) => (
          <View key={index} style={styles.balanceRow}>
            <View>
              <Text style={styles.balanceVendor}>{item.vendor}</Text>
              <Text style={styles.balanceCategory}>
                {categories.find(c => c.id === item.category_id)?.name || 'Category'}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.balanceAmount}>${item.remaining_balance.toLocaleString()}</Text>
              <Text style={styles.balancePaid}>Paid: ${item.total_paid.toLocaleString()}</Text>
            </View>
          </View>
        ))}
        {invoiceSummaries.length === 0 && <Text style={styles.emptyText}>No supplier balances yet.</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>INVOICES</Text>
        {invoices.map(inv => (
          <Pressable 
            key={inv.id} 
            style={styles.invoiceRow}
            onPress={() => { setEditingInvoice(inv); setShowInvoiceForm(true); }}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.invoiceVendor}>{inv.vendor}</Text>
              <Text style={styles.invoiceDate}>DUE: {inv.due_date}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', marginRight: 15 }}>
              <Text style={styles.invoiceAmount}>${inv.amount.toLocaleString()}</Text>
              <View style={[styles.statusBadge, { backgroundColor: inv.status === 'Paid' ? '#C5A021' : inv.status === 'Partial' ? '#001F3F' : '#777' }]}>
                <Text style={styles.statusText}>{inv.status.toUpperCase()}</Text>
              </View>
            </View>
            <Pressable 
              style={styles.paymentAction} 
              onPress={() => { setSelectedInvoice(inv); setShowPaymentForm(true); }}
            >
              <Text style={styles.paymentActionText}>PAY</Text>
            </Pressable>
          </Pressable>
        ))}
        {invoices.length === 0 && <Text style={styles.emptyText}>No invoices logged yet.</Text>}
        <LuxuryButton 
          title="ADD INVOICE" 
          onPress={() => { setEditingInvoice(undefined); setShowInvoiceForm(true); }} 
          style={{ marginTop: 10, height: 40 }}
          textStyle={{ fontSize: 10 }}
        />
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

      <InvoiceForm 
        visible={showInvoiceForm} 
        categories={categories} 
        invoice={editingInvoice}
        onClose={() => setShowInvoiceForm(false)} 
        onSave={loadData} 
      />

      {selectedInvoice && (
        <PaymentForm 
          visible={showPaymentForm} 
          invoice={selectedInvoice}
          onClose={() => setShowPaymentForm(false)} 
          onSave={loadData} 
        />
      )}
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
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E4E2',
    backgroundColor: 'transparent',
  },
  balanceVendor: {
    fontSize: 14,
    color: '#0F0F0F',
    fontWeight: 'bold',
  },
  balanceCategory: {
    fontSize: 10,
    color: '#777',
    textTransform: 'uppercase',
  },
  balanceAmount: {
    fontSize: 14,
    color: '#FF4136',
    fontWeight: 'bold',
  },
  balancePaid: {
    fontSize: 9,
    color: '#2ECC40',
  },
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E4E2',
    backgroundColor: 'transparent',
  },
  invoiceVendor: {
    fontSize: 15,
    color: '#0F0F0F',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  invoiceDate: {
    fontSize: 9,
    color: '#AAA',
    marginTop: 2,
  },
  invoiceAmount: {
    fontSize: 14,
    color: '#001F3F',
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    marginTop: 4,
  },
  statusText: {
    fontSize: 8,
    color: '#FFF',
    fontWeight: 'bold',
  },
  paymentAction: {
    borderWidth: 1,
    borderColor: '#C5A021',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
  },
  paymentActionText: {
    fontSize: 10,
    color: '#C5A021',
    fontWeight: 'bold',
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
