CREATE DATABASE IF NOT EXISTS expense_dashboard;
USE expense_dashboard;

CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category ENUM('Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others') NOT NULL,
    payment_mode ENUM('Cash', 'UPI', 'Debit/Credit Card', 'Net Banking') NOT NULL,
    expense_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);