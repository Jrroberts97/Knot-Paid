#!/bin/bash

# Initialize Budget
team-db "INSERT OR IGNORE INTO budget_settings (id, total_budget) VALUES (1, 50000)"

# Initialize Categories
team-db "INSERT OR IGNORE INTO budget_categories (id, name, budgeted_amount) VALUES ('cat1', 'Venue', 15000)"
team-db "INSERT OR IGNORE INTO budget_categories (id, name, budgeted_amount) VALUES ('cat2', 'Catering', 10000)"
team-db "INSERT OR IGNORE INTO budget_categories (id, name, budgeted_amount) VALUES ('cat3', 'Photography', 5000)"

# Initialize Expenses
team-db "INSERT OR IGNORE INTO expenses (id, category_id, vendor, amount, date, notes) VALUES ('exp1', 'cat1', 'Grand Ballroom', 5000, '2026-05-01', 'Deposit')"
team-db "INSERT OR IGNORE INTO expenses (id, category_id, vendor, amount, date, notes) VALUES ('exp2', 'cat2', 'Delicious Catering', 2000, '2026-05-10', 'Tasting deposit')"

# Initialize Tables
team-db "INSERT OR IGNORE INTO seating_tables (id, name, capacity, host) VALUES ('tab1', 'Table 01', 8, 'Bride Family')"
team-db "INSERT OR IGNORE INTO seating_tables (id, name, capacity, host) VALUES ('tab2', 'Table 02', 8, 'Groom Family')"

# Initialize Guests
team-db "INSERT OR IGNORE INTO guests (id, name, status, meal, plus_one, table_id) VALUES ('gst1', 'James Thompson', 'Confirmed', 'Vegan', 0, 'tab1')"
team-db "INSERT OR IGNORE INTO guests (id, name, status, meal, plus_one, table_id) VALUES ('gst2', 'Sarah Miller', 'Pending', 'Beef', 1, NULL)"
