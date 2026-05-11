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
  marketing_consent: boolean;
  data_sharing_consent: boolean;
  consent_timestamp?: string;
  referral_code: string;
  referred_by_id?: string | null;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  discount_percent: number;
  expiry: string;
  vendor_id: string;
}

export interface VendorPartner {
  id: string;
  name: string;
  service_type: string;
  logo_url: string;
  api_key: string;
  status: string;
}

export interface Invoice {
  id: string;
  category_id: string;
  vendor: string;
  amount: number;
  due_date: string;
  status: 'Pending' | 'Partial' | 'Paid';
  notes: string;
  file_uri: string | null;
}

export interface InvoicePayment {
  id: string;
  invoice_id: string;
  amount: number;
  date: string;
  notes: string;
}

export const DatabaseService = {
  async init() {
    await db.execAsync(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS budget_settings (id INTEGER PRIMARY KEY CHECK (id = 1), total_budget REAL);
      CREATE TABLE IF NOT EXISTS budget_categories (id TEXT PRIMARY KEY, name TEXT, budgeted_amount REAL);
      CREATE TABLE IF NOT EXISTS expenses (id TEXT PRIMARY KEY, category_id TEXT, vendor TEXT, amount REAL, date TEXT, notes TEXT, FOREIGN KEY(category_id) REFERENCES budget_categories(id));
      CREATE TABLE IF NOT EXISTS seating_tables (id TEXT PRIMARY KEY, name TEXT, capacity INTEGER, host TEXT);
      
      -- Update guests table with consent and referral fields
      CREATE TABLE IF NOT EXISTS guests (
        id TEXT PRIMARY KEY, 
        name TEXT, 
        status TEXT, 
        meal TEXT, 
        plus_one INTEGER, 
        table_id TEXT,
        marketing_consent INTEGER DEFAULT 0,
        data_sharing_consent INTEGER DEFAULT 0,
        consent_timestamp TEXT,
        referral_code TEXT UNIQUE,
        referred_by_id TEXT,
        FOREIGN KEY(table_id) REFERENCES seating_tables(id),
        FOREIGN KEY(referred_by_id) REFERENCES guests(id)
      );

      -- Promotions Infrastructure
      CREATE TABLE IF NOT EXISTS promotions (
        id TEXT PRIMARY KEY,
        title TEXT,
        description TEXT,
        discount_percent REAL,
        expiry TEXT,
        vendor_id TEXT
      );

      CREATE TABLE IF NOT EXISTS promotion_views (
        guest_id TEXT,
        promotion_id TEXT,
        viewed_at TEXT,
        used_at TEXT,
        PRIMARY KEY (guest_id, promotion_id),
        FOREIGN KEY(guest_id) REFERENCES guests(id),
        FOREIGN KEY(promotion_id) REFERENCES promotions(id)
      );

      -- Vendor Data Sharing
      CREATE TABLE IF NOT EXISTS vendor_partners (
        id TEXT PRIMARY KEY,
        name TEXT,
        service_type TEXT,
        logo_url TEXT,
        api_key TEXT,
        status TEXT
      );

      CREATE TABLE IF NOT EXISTS guest_data_sharing (
        guest_id TEXT,
        vendor_id TEXT,
        consented INTEGER,
        consent_date TEXT,
        revoked_date TEXT,
        PRIMARY KEY (guest_id, vendor_id),
        FOREIGN KEY(guest_id) REFERENCES guests(id),
        FOREIGN KEY(vendor_id) REFERENCES vendor_partners(id)
      );

      CREATE TABLE IF NOT EXISTS sharing_audit_log (
        id TEXT PRIMARY KEY,
        guest_id TEXT,
        vendor_id TEXT,
        action TEXT,
        timestamp TEXT
      );

      -- Invoice Storage & Payment Tracking
      CREATE TABLE IF NOT EXISTS invoices (
        id TEXT PRIMARY KEY,
        category_id TEXT,
        vendor TEXT,
        amount REAL,
        due_date TEXT,
        status TEXT,
        notes TEXT,
        file_uri TEXT,
        FOREIGN KEY(category_id) REFERENCES budget_categories(id)
      );

      CREATE TABLE IF NOT EXISTS invoice_payments (
        id TEXT PRIMARY KEY,
        invoice_id TEXT,
        amount REAL,
        date TEXT,
        notes TEXT,
        FOREIGN KEY(invoice_id) REFERENCES invoices(id)
      );
    `);

    // Migration for existing guests table if columns are missing
    try {
      await db.execAsync(`
        ALTER TABLE guests ADD COLUMN marketing_consent INTEGER DEFAULT 0;
      `);
    } catch (e) {}
    try {
      await db.execAsync(`
        ALTER TABLE guests ADD COLUMN data_sharing_consent INTEGER DEFAULT 0;
      `);
    } catch (e) {}
    try {
      await db.execAsync(`
        ALTER TABLE guests ADD COLUMN consent_timestamp TEXT;
      `);
    } catch (e) {}
    try {
      await db.execAsync(`
        ALTER TABLE guests ADD COLUMN referral_code TEXT;
      `);
    } catch (e) {}
    try {
      await db.execAsync(`
        ALTER TABLE guests ADD COLUMN referred_by_id TEXT;
      `);
    } catch (e) {}
    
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
    const referral_code = guest.referral_code || Math.random().toString(36).substring(2, 8).toUpperCase();
    await db.runAsync(
      'INSERT INTO guests (id, name, status, meal, plus_one, table_id, marketing_consent, data_sharing_consent, consent_timestamp, referral_code, referred_by_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      guest.id, guest.name, guest.status, guest.meal, guest.plus_one ? 1 : 0, guest.table_id, 
      guest.marketing_consent ? 1 : 0, guest.data_sharing_consent ? 1 : 0, 
      guest.marketing_consent || guest.data_sharing_consent ? (guest.consent_timestamp || new Date().toISOString()) : null,
      referral_code, guest.referred_by_id
    );
  },

  async updateGuest(guest: Guest) {
    await db.runAsync(
      'UPDATE guests SET name = ?, status = ?, meal = ?, plus_one = ?, table_id = ?, marketing_consent = ?, data_sharing_consent = ?, consent_timestamp = ?, referral_code = ?, referred_by_id = ? WHERE id = ?',
      guest.name, guest.status, guest.meal, guest.plus_one ? 1 : 0, guest.table_id, 
      guest.marketing_consent ? 1 : 0, guest.data_sharing_consent ? 1 : 0, guest.consent_timestamp,
      guest.referral_code, guest.referred_by_id, guest.id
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
  },

  async getGuestByReferralCode(code: string) {
    return await db.getFirstAsync<Guest>('SELECT * FROM guests WHERE referral_code = ?', code);
  },

  // Promotions
  async getPromotions() {
    return await db.getAllAsync<Promotion>('SELECT * FROM promotions');
  },

  async addPromotion(promo: Promotion) {
    await db.runAsync(
      'INSERT INTO promotions (id, title, description, discount_percent, expiry, vendor_id) VALUES (?, ?, ?, ?, ?, ?)',
      promo.id, promo.title, promo.description, promo.discount_percent, promo.expiry, promo.vendor_id
    );
  },

  async trackPromotionView(guestId: string, promoId: string) {
    await db.runAsync(
      'INSERT OR REPLACE INTO promotion_views (guest_id, promotion_id, viewed_at) VALUES (?, ?, ?)',
      guestId, promoId, new Date().toISOString()
    );
  },

  async markPromotionUsed(guestId: string, promoId: string) {
    await db.runAsync(
      'UPDATE promotion_views SET used_at = ? WHERE guest_id = ? AND promotion_id = ?',
      new Date().toISOString(), guestId, promoId
    );
  },

  // Referrals
  async getReferralStats(guestId: string) {
    return await db.getAllAsync<{id: string, name: string}>('SELECT id, name FROM guests WHERE referred_by_id = ?', guestId);
  },

  // Vendors
  async getVendors() {
    return await db.getAllAsync<VendorPartner>('SELECT * FROM vendor_partners');
  },

  async addVendor(vendor: VendorPartner) {
    await db.runAsync(
      'INSERT INTO vendor_partners (id, name, service_type, logo_url, api_key, status) VALUES (?, ?, ?, ?, ?, ?)',
      vendor.id, vendor.name, vendor.service_type, vendor.logo_url, vendor.api_key, vendor.status
    );
  },

  async updateVendorConsent(guestId: string, vendorId: string, consented: boolean) {
    const now = new Date().toISOString();
    if (consented) {
      await db.runAsync(
        'INSERT OR REPLACE INTO guest_data_sharing (guest_id, vendor_id, consented, consent_date, revoked_date) VALUES (?, ?, 1, ?, NULL)',
        guestId, vendorId, now
      );
      await db.runAsync(
        'INSERT INTO sharing_audit_log (id, guest_id, vendor_id, action, timestamp) VALUES (?, ?, ?, ?, ?)',
        Math.random().toString(36).substring(2), guestId, vendorId, 'CONSENT_GIVEN', now
      );
    } else {
      await db.runAsync(
        'UPDATE guest_data_sharing SET consented = 0, revoked_date = ? WHERE guest_id = ? AND vendor_id = ?',
        now, guestId, vendorId
      );
      await db.runAsync(
        'INSERT INTO sharing_audit_log (id, guest_id, vendor_id, action, timestamp) VALUES (?, ?, ?, ?, ?)',
        Math.random().toString(36).substring(2), guestId, vendorId, 'CONSENT_REVOKED', now
      );
    }
  },

  async getSharedGuestData(vendorId: string) {
    return await db.getAllAsync<any>(`
      SELECT g.id, g.name, g.status, g.meal, s.consent_date
      FROM guests g
      JOIN guest_data_sharing s ON g.id = s.guest_id
      WHERE s.vendor_id = ? AND s.consented = 1
    `, vendorId);
  },

  async getSharingAuditLog(guestId?: string) {
    if (guestId) {
      return await db.getAllAsync('SELECT * FROM sharing_audit_log WHERE guest_id = ? ORDER BY timestamp DESC', guestId);
    }
    return await db.getAllAsync('SELECT * FROM sharing_audit_log ORDER BY timestamp DESC');
  },

  // Invoices
  async getInvoices() {
    return await db.getAllAsync<Invoice>('SELECT * FROM invoices ORDER BY due_date ASC');
  },

  async addInvoice(invoice: Invoice) {
    await db.runAsync(
      'INSERT INTO invoices (id, category_id, vendor, amount, due_date, status, notes, file_uri) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      invoice.id, invoice.category_id, invoice.vendor, invoice.amount, invoice.due_date, invoice.status, invoice.notes, invoice.file_uri
    );
  },

  async updateInvoice(invoice: Invoice) {
    await db.runAsync(
      'UPDATE invoices SET category_id = ?, vendor = ?, amount = ?, due_date = ?, status = ?, notes = ?, file_uri = ? WHERE id = ?',
      invoice.category_id, invoice.vendor, invoice.amount, invoice.due_date, invoice.status, invoice.notes, invoice.file_uri, invoice.id
    );
  },

  async deleteInvoice(id: string) {
    await db.runAsync('DELETE FROM invoices WHERE id = ?', id);
  },

  // Payments
  async getPayments(invoiceId?: string) {
    if (invoiceId) {
      return await db.getAllAsync<InvoicePayment>('SELECT * FROM invoice_payments WHERE invoice_id = ? ORDER BY date DESC', invoiceId);
    }
    return await db.getAllAsync<InvoicePayment>('SELECT * FROM invoice_payments ORDER BY date DESC');
  },

  async addPayment(payment: InvoicePayment) {
    await db.runAsync(
      'INSERT INTO invoice_payments (id, invoice_id, amount, date, notes) VALUES (?, ?, ?, ?, ?)',
      payment.id, payment.invoice_id, payment.amount, payment.date, payment.notes
    );
    // Update invoice status after payment
    const invoice = await db.getFirstAsync<Invoice>('SELECT * FROM invoices WHERE id = ?', payment.invoice_id);
    if (invoice) {
      const payments = await db.getAllAsync<InvoicePayment>('SELECT * FROM invoice_payments WHERE invoice_id = ?', payment.invoice_id);
      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      let status: Invoice['status'] = 'Pending';
      if (totalPaid >= invoice.amount) {
        status = 'Paid';
      } else if (totalPaid > 0) {
        status = 'Partial';
      }
      await db.runAsync('UPDATE invoices SET status = ? WHERE id = ?', status, invoice.id);
    }
  },

  async getInvoiceSummaries() {
    return await db.getAllAsync<{
      category_id: string,
      vendor: string,
      total_amount: number,
      total_paid: number,
      remaining_balance: number
    }>(`
      SELECT 
        i.category_id, 
        i.vendor, 
        SUM(i.amount) as total_amount,
        COALESCE(SUM(p.amount), 0) as total_paid,
        (SUM(i.amount) - COALESCE(SUM(p.amount), 0)) as remaining_balance
      FROM invoices i
      LEFT JOIN invoice_payments p ON i.id = p.invoice_id
      GROUP BY i.category_id, i.vendor
    `);
  }
};

