import { Difficulty } from '../types/academy';

export const SQL_SEED_SCRIPT = `
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  segment TEXT NOT NULL,
  city TEXT NOT NULL,
  signup_date TEXT NOT NULL
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit_price REAL NOT NULL,
  unit_cost REAL NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  channel TEXT NOT NULL
);

CREATE TABLE order_items (
  item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  discount_pct REAL NOT NULL
);

CREATE TABLE subscriptions (
  sub_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  plan TEXT NOT NULL,
  monthly_mrr REAL NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL
);

INSERT INTO customers VALUES
  (1, 'Aarav Mehta', 'Enterprise', 'Mumbai', '2025-11-10'),
  (2, 'Priya Nair', 'SMB', 'Bengaluru', '2025-12-02'),
  (3, 'Rohan Kulkarni', 'Consumer', 'Pune', '2026-01-05'),
  (4, 'Sneha Iyer', 'Enterprise', 'Bengaluru', '2026-01-12'),
  (5, 'Vikram Shah', 'SMB', 'Delhi', '2026-01-25'),
  (6, 'Ananya Rao', 'Consumer', 'Mumbai', '2026-02-08'),
  (7, 'Kabir Verma', 'SMB', 'Pune', '2026-02-19'),
  (8, 'Meera Joshi', 'Consumer', 'Delhi', '2026-03-04');

INSERT INTO products VALUES
  (10, 'Cloud BI Suite', 'SaaS', 500, 100),
  (11, 'Analytics Add-on', 'SaaS', 200, 40),
  (12, 'POS Smart Terminal', 'Hardware', 350, 210),
  (13, 'Barcode Scanner Pro', 'Hardware', 150, 85),
  (14, 'Onboarding Workshop', 'Services', 800, 320),
  (15, 'Data Audit Package', 'Services', 600, 240);

INSERT INTO orders VALUES
  (101, 1, '2026-01-15', 'paid', 'Sales'),
  (102, 2, '2026-01-20', 'paid', 'Web'),
  (103, 3, '2026-01-28', 'refunded', 'Mobile'),
  (104, 1, '2026-02-04', 'paid', 'Sales'),
  (105, 4, '2026-02-11', 'paid', 'Sales'),
  (106, 2, '2026-02-18', 'paid', 'Web'),
  (107, 5, '2026-02-25', 'pending', 'Mobile'),
  (108, 6, '2026-03-03', 'paid', 'Mobile'),
  (109, 4, '2026-03-10', 'paid', 'Web'),
  (110, 1, '2026-03-18', 'paid', 'Sales'),
  (111, 7, '2026-03-22', 'paid', 'Web'),
  (112, 3, '2026-03-26', 'paid', 'Mobile');

INSERT INTO order_items VALUES
  (1, 101, 10, 2, 0.10),
  (2, 101, 14, 1, 0.00),
  (3, 102, 11, 3, 0.00),
  (4, 103, 13, 2, 0.00),
  (5, 104, 11, 4, 0.05),
  (6, 105, 10, 3, 0.10),
  (7, 105, 15, 1, 0.00),
  (8, 106, 12, 2, 0.05),
  (9, 107, 13, 1, 0.00),
  (10, 108, 11, 2, 0.00),
  (11, 109, 14, 1, 0.10),
  (12, 110, 10, 2, 0.00),
  (13, 111, 12, 1, 0.00),
  (14, 111, 13, 2, 0.10),
  (15, 112, 11, 1, 0.00),
  (16, 112, 13, 1, 0.00);

INSERT INTO subscriptions VALUES
  (1, 1, 'Enterprise', 1200, 'active', '2025-11-15'),
  (2, 2, 'Pro', 300, 'active', '2025-12-05'),
  (3, 3, 'Starter', 50, 'churned', '2026-01-06'),
  (4, 4, 'Enterprise', 1200, 'active', '2026-01-15'),
  (5, 5, 'Pro', 300, 'active', '2026-01-26'),
  (6, 6, 'Starter', 50, 'active', '2026-02-10'),
  (7, 7, 'Pro', 300, 'churned', '2026-02-20');
`;

export const SCHEMA_TABLES = [
  { name: 'customers', cols: 'customer_id, name, segment, city, signup_date' },
  { name: 'products', cols: 'product_id, product_name, category, unit_price, unit_cost' },
  { name: 'orders', cols: 'order_id, customer_id, order_date, status, channel' },
  { name: 'order_items', cols: 'item_id, order_id, product_id, quantity, discount_pct' },
  { name: 'subscriptions', cols: 'sub_id, customer_id, plan, monthly_mrr, status, started_at' },
];

export interface SqlChallenge {
  id: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  prompt: string;
  starterQuery: string;
  hint: string;
  solutionQuery: string;
  explanation: string;
  ordered?: boolean;
}

export const SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: 'sql-1',
    title: 'Enterprise Customers in Bengaluru or Mumbai',
    difficulty: 'beginner',
    topic: 'SELECT, WHERE, IN',
    prompt: 'Return name and city for all customers whose segment is "Enterprise" and city is in ("Mumbai", "Bengaluru"), ordered by name ascending.',
    starterQuery: 'SELECT name, city\nFROM customers\nWHERE segment = \'Enterprise\'\nORDER BY name;',
    hint: 'Add AND city IN (\'Mumbai\', \'Bengaluru\') inside your WHERE clause.',
    solutionQuery: "SELECT name, city FROM customers WHERE segment = 'Enterprise' AND city IN ('Mumbai', 'Bengaluru') ORDER BY name;",
    explanation: 'IN checks membership across multiple discrete values cleanly without repeating OR conditions.',
    ordered: true
  },
  {
    id: 'sql-2',
    title: 'Paid Order Count by Sales Channel',
    difficulty: 'beginner',
    topic: 'GROUP BY, COUNT',
    prompt: 'Count how many orders have status = "paid" for each channel. Return channel and order_count, sorted from highest order_count to lowest.',
    starterQuery: "SELECT channel, COUNT(*) AS order_count\nFROM orders\n-- filter and group here\n;",
    hint: "Filter with WHERE status = 'paid' before GROUP BY channel, then ORDER BY order_count DESC.",
    solutionQuery: "SELECT channel, COUNT(*) AS order_count FROM orders WHERE status = 'paid' GROUP BY channel ORDER BY order_count DESC;",
    explanation: 'WHERE filters individual rows before GROUP BY aggregates them into channel buckets.',
    ordered: true
  },
  {
    id: 'sql-3',
    title: 'Product Gross Margin Percentage',
    difficulty: 'beginner',
    topic: 'Arithmetic & ROUND',
    prompt: 'Return product_name, category, and gross_margin_pct rounded to 1 decimal place: ROUND(((unit_price - unit_cost) / unit_price) * 100, 1). Sort by gross_margin_pct DESC.',
    starterQuery: 'SELECT product_name, category,\n  ROUND(((unit_price - unit_cost) / unit_price) * 100, 1) AS gross_margin_pct\nFROM products\nORDER BY gross_margin_pct DESC;',
    hint: 'Make sure unit_price is already REAL (decimal) so SQLite performs floating-point division.',
    solutionQuery: 'SELECT product_name, category, ROUND(((unit_price - unit_cost) / unit_price) * 100, 1) AS gross_margin_pct FROM products ORDER BY gross_margin_pct DESC;',
    explanation: 'BAs frequently compute margin % directly in SQL to spot high-margin SaaS vs lower-margin Hardware products.',
    ordered: true
  },
  {
    id: 'sql-4',
    title: 'Active MRR by Subscription Plan',
    difficulty: 'beginner',
    topic: 'SUM, WHERE, GROUP BY',
    prompt: 'Calculate total active monthly recurring revenue (SUM(monthly_mrr) AS total_mrr) and subscriber count (COUNT(*) AS subscribers) per plan where status = "active", ordered by total_mrr DESC.',
    starterQuery: "SELECT plan, SUM(monthly_mrr) AS total_mrr, COUNT(*) AS subscribers\nFROM subscriptions\nWHERE status = 'active'\nGROUP BY plan\nORDER BY total_mrr DESC;",
    hint: "Filter status = 'active', group by plan, and sort descending by total_mrr.",
    solutionQuery: "SELECT plan, SUM(monthly_mrr) AS total_mrr, COUNT(*) AS subscribers FROM subscriptions WHERE status = 'active' GROUP BY plan ORDER BY total_mrr DESC;",
    explanation: 'Separating active vs churned subscriptions prevents inflated MRR reporting.',
    ordered: true
  },
  {
    id: 'sql-5',
    title: 'Top 3 Customers by Net Paid Revenue',
    difficulty: 'intermediate',
    topic: 'Multi-Table JOIN',
    prompt: 'Join customers, orders, order_items, and products to calculate net paid revenue per customer: ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS net_revenue where o.status = "paid". Return name and net_revenue for the top 3 customers.',
    starterQuery: "SELECT c.name,\n  ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS net_revenue\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\n-- join order_items and products\nLIMIT 3;",
    hint: "Join order_items oi ON o.order_id = oi.order_id and products p ON oi.product_id = p.product_id, filter o.status = 'paid', GROUP BY c.customer_id, c.name, ORDER BY net_revenue DESC LIMIT 3.",
    solutionQuery: "SELECT c.name, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS net_revenue FROM customers c JOIN orders o ON c.customer_id = o.customer_id JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY c.customer_id, c.name ORDER BY net_revenue DESC LIMIT 3;",
    explanation: 'Combining normalized order line-items with product prices and discounts is a core daily BA query.',
    ordered: true
  },
  {
    id: 'sql-6',
    title: 'Customers Without Any Paid Orders',
    difficulty: 'intermediate',
    topic: 'LEFT JOIN & NULL Check',
    prompt: 'Find all customer names who have ZERO paid orders (either no orders at all, or only pending/refunded orders). Return name ordered alphabetically.',
    starterQuery: "SELECT c.name\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'paid'\nWHERE o.order_id IS NULL\nORDER BY c.name;",
    hint: "Putting o.status = 'paid' inside the LEFT JOIN ON condition keeps customers whose only orders were pending or refunded!",
    solutionQuery: "SELECT c.name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'paid' WHERE o.order_id IS NULL ORDER BY c.name;",
    explanation: 'CRITICAL BA TRAP: Putting o.status = \'paid\' in the WHERE clause would accidentally turn a LEFT JOIN into an INNER JOIN and drop Vikram and Meera!',
    ordered: true
  },
  {
    id: 'sql-7',
    title: 'Products Priced Above Category Average',
    difficulty: 'intermediate',
    topic: 'Correlated Subquery',
    prompt: 'List product_name, category, and unit_price for products whose unit_price is strictly greater than the average unit_price of their own category. Order by unit_price DESC.',
    starterQuery: 'SELECT p.product_name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price > (\n  SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category\n)\nORDER BY p.unit_price DESC;',
    hint: 'Correlate the inner subquery by matching p2.category = p.category.',
    solutionQuery: 'SELECT p.product_name, p.category, p.unit_price FROM products p WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category) ORDER BY p.unit_price DESC;',
    explanation: 'Correlated subqueries benchmark each row against its peer group dynamically.',
    ordered: true
  },
  {
    id: 'sql-8',
    title: 'Net Revenue & Units Sold by Product Category',
    difficulty: 'intermediate',
    topic: 'HAVING & Aggregation',
    prompt: 'For paid orders only, return category, total_units (SUM(quantity)), and net_revenue (ROUND(SUM(quantity * unit_price * (1 - discount_pct)), 2)) for categories with net_revenue > 1000, sorted by net_revenue DESC.',
    starterQuery: "SELECT p.category, SUM(oi.quantity) AS total_units,\n  ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS net_revenue\nFROM orders o\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN products p ON oi.product_id = p.product_id\nWHERE o.status = 'paid'\nGROUP BY p.category\nHAVING net_revenue > 1000\nORDER BY net_revenue DESC;",
    hint: 'Use WHERE before grouping to filter paid orders, and HAVING after GROUP BY to filter aggregated net_revenue > 1000.',
    solutionQuery: "SELECT p.category, SUM(oi.quantity) AS total_units, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS net_revenue FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY p.category HAVING net_revenue > 1000 ORDER BY net_revenue DESC;",
    explanation: 'WHERE filters raw rows; HAVING filters aggregated groups.',
    ordered: true
  },
  {
    id: 'sql-9',
    title: 'CTE Customer Revenue Tiering (VIP / Growth / Standard)',
    difficulty: 'advanced',
    topic: 'CTE (WITH) & CASE',
    prompt: 'Using a CTE named customer_spend for paid orders, classify each paying customer as "VIP" (>= 2000), "Growth" (>= 500 and < 2000), or "Standard" (< 500). Return name, total_spend, and tier ordered by total_spend DESC.',
    starterQuery: "WITH customer_spend AS (\n  SELECT c.name, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS total_spend\n  FROM customers c\n  JOIN orders o ON c.customer_id = o.customer_id\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'paid'\n  GROUP BY c.customer_id, c.name\n)\nSELECT name, total_spend,\n  CASE\n    WHEN total_spend >= 2000 THEN 'VIP'\n    WHEN total_spend >= 500 THEN 'Growth'\n    ELSE 'Standard'\n  END AS tier\nFROM customer_spend\nORDER BY total_spend DESC;",
    hint: 'Wrap the customer revenue aggregation inside WITH customer_spend AS (...), then apply CASE WHEN in the outer SELECT.',
    solutionQuery: "WITH customer_spend AS (SELECT c.name, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS total_spend FROM customers c JOIN orders o ON c.customer_id = o.customer_id JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY c.customer_id, c.name) SELECT name, total_spend, CASE WHEN total_spend >= 2000 THEN 'VIP' WHEN total_spend >= 500 THEN 'Growth' ELSE 'Standard' END AS tier FROM customer_spend ORDER BY total_spend DESC;",
    explanation: 'CTEs make multi-step business logic readable and easy to review with stakeholders or engineers.',
    ordered: true
  },
  {
    id: 'sql-10',
    title: 'Rank Products Within Each Category (Window Function)',
    difficulty: 'advanced',
    topic: 'RANK() OVER (PARTITION BY)',
    prompt: 'Calculate total paid net revenue per product, then rank products inside each category using RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS category_rank. Return category, product_name, revenue, category_rank.',
    starterQuery: "WITH prod_rev AS (\n  SELECT p.category, p.product_name,\n    ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS revenue\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'paid'\n  GROUP BY p.product_id, p.category, p.product_name\n)\nSELECT category, product_name, revenue,\n  RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS category_rank\nFROM prod_rev\nORDER BY category, category_rank;",
    hint: 'First compute product revenue in a CTE, then apply RANK() OVER (PARTITION BY category ORDER BY revenue DESC).',
    solutionQuery: "WITH prod_rev AS (SELECT p.category, p.product_name, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS revenue FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY p.product_id, p.category, p.product_name) SELECT category, product_name, revenue, RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS category_rank FROM prod_rev ORDER BY category, category_rank;",
    explanation: 'PARTITION BY resets the ranking counter for each category without collapsing rows.',
    ordered: true
  },
  {
    id: 'sql-11',
    title: 'Cumulative Running Monthly Revenue',
    difficulty: 'advanced',
    topic: 'SUM() OVER (Running Total)',
    prompt: 'Aggregate paid net revenue by month (strftime("%Y-%m", o.order_date) AS month), then compute running cumulative revenue across months using SUM(monthly_rev) OVER (ORDER BY month). Return month, monthly_rev, cumulative_rev.',
    starterQuery: "WITH monthly AS (\n  SELECT strftime('%Y-%m', o.order_date) AS month,\n    ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS monthly_rev\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'paid'\n  GROUP BY month\n)\nSELECT month, monthly_rev,\n  ROUND(SUM(monthly_rev) OVER (ORDER BY month), 2) AS cumulative_rev\nFROM monthly\nORDER BY month;",
    hint: "In SQLite, use strftime('%Y-%m', o.order_date) to extract YYYY-MM.",
    solutionQuery: "WITH monthly AS (SELECT strftime('%Y-%m', o.order_date) AS month, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS monthly_rev FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY month) SELECT month, monthly_rev, ROUND(SUM(monthly_rev) OVER (ORDER BY month), 2) AS cumulative_rev FROM monthly ORDER BY month;",
    explanation: 'SUM() OVER (ORDER BY month) gives executive Year-to-Date (YTD) running totals in one pass.',
    ordered: true
  },
  {
    id: 'sql-12',
    title: 'Month-over-Month Revenue Growth % (LAG)',
    difficulty: 'advanced',
    topic: 'LAG() Window Function',
    prompt: 'Using monthly paid revenue, include prev_month_rev via LAG(monthly_rev) OVER (ORDER BY month) and calculate mom_growth_pct rounded to 1 decimal: ROUND(((monthly_rev - prev_month_rev) / prev_month_rev) * 100, 1).',
    starterQuery: "WITH monthly AS (\n  SELECT strftime('%Y-%m', o.order_date) AS month,\n    ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS monthly_rev\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'paid'\n  GROUP BY month\n)\nSELECT month, monthly_rev,\n  LAG(monthly_rev) OVER (ORDER BY month) AS prev_month_rev,\n  ROUND(((monthly_rev - LAG(monthly_rev) OVER (ORDER BY month)) / NULLIF(LAG(monthly_rev) OVER (ORDER BY month), 0)) * 100, 1) AS mom_growth_pct\nFROM monthly\nORDER BY month;",
    hint: 'LAG(col) OVER (ORDER BY month) fetches the previous row value (NULL for the first month).',
    solutionQuery: "WITH monthly AS (SELECT strftime('%Y-%m', o.order_date) AS month, ROUND(SUM(oi.quantity * p.unit_price * (1 - oi.discount_pct)), 2) AS monthly_rev FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE o.status = 'paid' GROUP BY month) SELECT month, monthly_rev, LAG(monthly_rev) OVER (ORDER BY month) AS prev_month_rev, ROUND(((monthly_rev - LAG(monthly_rev) OVER (ORDER BY month)) / NULLIF(LAG(monthly_rev) OVER (ORDER BY month), 0)) * 100, 1) AS mom_growth_pct FROM monthly ORDER BY month;",
    explanation: 'LAG() eliminates messy self-joins when comparing current month vs prior month KPIs.',
    ordered: true
  }
];
