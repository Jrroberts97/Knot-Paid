import * as SQLite from 'expo-sqlite';

// Open the database
const db = SQLite.openDatabaseSync('knotpaid.db');

export interface BudgetSettings {
  total_budget: number;
}

export interface Category {
  id: string;
  name: string;
  budgeted_amount: number;
}

export interface Expense {
  id: string;
  category_id: string;
  vendor: string;
  amount: number;
  date: string;
  notes: string;
}

export interface SeatingTable {
  id: string;
  name: string;
  capacity: number;
  host: string;
}

export interface Guest {
  id: string;
  name: string;
  status: 'Pending' | 'Confirmed' | 'Declined';
  meal: string;
  plus_one: boolean;
  table_id: string | null;
}

export const DatabaseService = {
  async init() {
    await db.execAsync(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS budget_settings (id INTEGER PRIMARY KEY CHECK (id = 1), total_budget REAL);
      CREATE TABLE IF NOT EXISTS budget_categories (id TEXT PRIMARY KEY, name TEXT, budgeted_amount REAL);
      CREATE TABLE IF NOT EXISTS expenses (id TEXT PRIMARY KEY, category_id TEXT, vendor TEXT, amount REAL, date TEXT, notes TEXT, FOREIGN KEY(category_id) REFERENCES budget_categories(id));
      CREATE TABLE IF NOT EXISTS seating_tables (id TEXT PRIMARY KEY, name TEXT, capacity INTEGER, host TEXT);
      CREATE TABLE IF NOT EXISTS guests (id TEXT PRIMARY KEY, name TEXT, status TEXT, meal TEXT, plus_one INTEGER, table_id TEXT, FOREIGN KEY(table_id) REFERENCES seating_tables(id));
    `);
    
    // Initialize default budget if not exists
    const settings = await db.getFirstAsync<BudgetSettings>('SELECT * FROM budget_settings WHERE id = 1');
    if (!settings) {
      await db.runAsync('INSERT INTO budget_settings (id, total_budget) VALUES (1, 50000)');
    }
  },

  // Budget
  async getBudgetSettings() {
    return await db.getFirstAsync<BudgetSettings>('SELECT * FROM budget_settings WHERE id = 1');
  },

  async updateBudget(amount: number) {
    await db.runAsync('UPDATE budget_settings SET total_budget = ? WHERE id = 1', amount);
  },

  // Categories
  async getCategories() {
    return await db.getAllAsync<Category>('SELECT * FROM budget_categories');
  },

  async addCategory(id: string, name: string, amount: number) {
    await db.runAsync('INSERT INTO budget_categories (id, name, budgeted_amount) VALUES (?, ?, ?)', id, name, amount);
  },

  async updateCategory(id: string, name: string, amount: number) {
    await db.runAsync('UPDATE budget_categories SET name = ?, budgeted_amount = ? WHERE id = ?', name, amount, id);
  },

  async deleteCategory(id: string) {
    await db.runAsync('DELETE FROM budget_categories WHERE id = ?', id);
  },

  // Expenses
  async getExpenses() {
    return await db.getAllAsync<Expense>('SELECT * FROM expenses ORDER BY date DESC');
  },

  async addExpense(expense: Expense) {
    await db.runAsync(
      'INSERT INTO expenses (id, category_id, vendor, amount, date, notes) VALUES (?, ?, ?, ?, ?, ?)',
      expense.id, expense.category_id, expense.vendor, expense.amount, expense.date, expense.notes
    );
  },

  async updateExpense(expense: Expense) {
    await db.runAsync(
      'UPDATE expenses SET category_id = ?, vendor = ?, amount = ?, date = ?, notes = ? WHERE id = ?',
      expense.category_id, expense.vendor, expense.amount, expense.date, expense.notes, expense.id
    );
  },

  async deleteExpense(id: string) {
    await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
  },

  // Guests
  async getGuests() {
    return await db.getAllAsync<Guest>('SELECT * FROM guests');
  },

  async addGuest(guest: Guest) {
    await db.runAsync(
      'INSERT INTO guests (id, name, status, meal, plus_one, table_id) VALUES (?, ?, ?, ?, ?, ?)',
      guest.id, guest.name, guest.status, guest.meal, guest.plus_one ? 1 : 0, guest.table_id
    );
  },

  async updateGuest(guest: Guest) {
    await db.runAsync(
      'UPDATE guests SET name = ?, status = ?, meal = ?, plus_one = ?, table_id = ? WHERE id = ?',
      guest.name, guest.status, guest.meal, guest.plus_one ? 1 : 0, guest.table_id, guest.id
    );
  },

  async deleteGuest(id: string) {
    await db.runAsync('DELETE FROM guests WHERE id = ?', id);
  },

  // Tables
  async getTables() {
    return await db.getAllAsync<SeatingTable>('SELECT * FROM seating_tables');
  },

  async addTable(table: SeatingTable) {
    await db.runAsync(
      'INSERT INTO seating_tables (id, name, capacity, host) VALUES (?, ?, ?, ?)',
      table.id, table.name, table.capacity, table.host
    );
  },

  async updateTable(table: SeatingTable) {
    await db.runAsync(
      'UPDATE seating_tables SET name = ?, capacity = ?, host = ? WHERE id = ?',
      table.name, table.capacity, table.host, table.id
    );
  },

  async deleteTable(id: string) {
    await db.runAsync('DELETE FROM seating_tables WHERE id = ?', id);
  }
};
