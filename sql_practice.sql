-- =====================================================================
-- PostgreSQL Practice File (Safe & Standalone)
-- =====================================================================
-- Runs inside a separate `practice` schema so it will NOT touch
-- any of your app tables in `public`.
-- =====================================================================

CREATE SCHEMA IF NOT EXISTS practice;
SET search_path TO practice;

-- ---------------------------------------------------------------------
-- 1. CLEANUP (safe to re-run from top to bottom)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS assets;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

-- ---------------------------------------------------------------------
-- 2. CREATE TABLES (DDL)
-- ---------------------------------------------------------------------
CREATE TABLE departments (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    location    VARCHAR(100) DEFAULT 'HQ'
);

CREATE TABLE employees (
    id            SERIAL PRIMARY KEY,
    emp_code      VARCHAR(20) NOT NULL UNIQUE,
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(150) UNIQUE,
    department_id INT REFERENCES departments(id) ON DELETE SET NULL,
    manager_id    INT REFERENCES employees(id) ON DELETE SET NULL,
    salary        NUMERIC(10, 2) CHECK (salary >= 0),
    joined_at     DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE assets (
    id            SERIAL PRIMARY KEY,
    asset_tag     VARCHAR(30) NOT NULL UNIQUE,
    category      VARCHAR(50) NOT NULL,
    brand         VARCHAR(60),
    purchase_cost NUMERIC(10, 2) DEFAULT 0 CHECK (purchase_cost >= 0),
    status        VARCHAR(30) NOT NULL DEFAULT 'Available'
                  CHECK (status IN ('Available', 'Assigned', 'Maintenance', 'Retired')),
    assigned_to   INT REFERENCES employees(id) ON DELETE SET NULL,
    purchased_at  DATE
);

-- ---------------------------------------------------------------------
-- 3. INSERT SAMPLE DATA (DML)
-- ---------------------------------------------------------------------
INSERT INTO departments (name, location) VALUES
    ('IT', 'Floor 2'),
    ('HR', 'Floor 1'),
    ('Finance', 'Floor 3'),
    ('Operations', 'Plant A');

INSERT INTO employees (emp_code, full_name, email, department_id, manager_id, salary, joined_at, is_active) VALUES
    ('EMP001', 'Aarav Sharma',   'aarav@example.com',   1, NULL, 95000, '2023-01-15', TRUE),
    ('EMP002', 'Priya Nair',     'priya@example.com',   1, 1,    72000, '2023-06-01', TRUE),
    ('EMP003', 'Rohan Verma',    'rohan@example.com',   2, NULL, 80000, '2022-11-10', TRUE),
    ('EMP004', 'Sneha Gupta',    'sneha@example.com',   3, NULL, 88000, '2024-02-20', TRUE),
    ('EMP005', 'Karan Mehta',    'karan@example.com',   3, 4,    55000, '2025-03-05', TRUE),
    ('EMP006', 'Neha Joshi',     'neha@example.com',    1, 1,    68000, '2024-08-12', FALSE);

INSERT INTO assets (asset_tag, category, brand, purchase_cost, status, assigned_to, purchased_at) VALUES
    ('AST-101', 'Laptop',  'Dell',    75000, 'Assigned',    1,    '2023-01-20'),
    ('AST-102', 'Laptop',  'HP',      62000, 'Assigned',    2,    '2023-06-10'),
    ('AST-103', 'Monitor', 'LG',      18000, 'Assigned',    1,    '2023-02-01'),
    ('AST-104', 'Laptop',  'Lenovo',  68000, 'Available',   NULL, '2024-09-01'),
    ('AST-105', 'Printer', 'Epson',   24000, 'Maintenance', NULL, '2022-05-15'),
    ('AST-106', 'Laptop',  'Apple',   135000,'Assigned',    4,    '2024-03-01'),
    ('AST-107', 'Desktop', 'Dell',    52000, 'Retired',     NULL, '2020-04-18');

-- ---------------------------------------------------------------------
-- 4. BASIC SELECT, FILTERING & SORTING
-- ---------------------------------------------------------------------
-- All active employees sorted by highest salary
SELECT emp_code, full_name, salary, joined_at
FROM employees
WHERE is_active = TRUE
ORDER BY salary DESC;

-- Case-insensitive pattern search (PostgreSQL ILIKE)
SELECT asset_tag, brand, category, status
FROM assets
WHERE brand ILIKE 'd%';

-- Distinct categories and pagination
SELECT DISTINCT category FROM assets ORDER BY category;
SELECT * FROM assets ORDER BY purchased_at DESC LIMIT 3 OFFSET 0;

-- ---------------------------------------------------------------------
-- 5. UPDATE & DELETE (wrapped in comments so sample data stays intact)
-- ---------------------------------------------------------------------
-- UPDATE assets SET status = 'Available', assigned_to = NULL WHERE asset_tag = 'AST-105';
-- DELETE FROM assets WHERE status = 'Retired';

-- ---------------------------------------------------------------------
-- 6. AGGREGATIONS, GROUP BY & HAVING
-- ---------------------------------------------------------------------
SELECT
    status,
    COUNT(*) AS asset_count,
    SUM(purchase_cost) AS total_value,
    ROUND(AVG(purchase_cost), 2) AS avg_value
FROM assets
GROUP BY status
ORDER BY asset_count DESC;

-- Departments with more than 1 employee
SELECT d.name AS department, COUNT(e.id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.name
HAVING COUNT(e.id) > 1
ORDER BY headcount DESC;

-- ---------------------------------------------------------------------
-- 7. JOINS
-- ---------------------------------------------------------------------
-- Employees with their department and manager (self-join)
SELECT
    e.emp_code,
    e.full_name AS employee,
    d.name AS department,
    COALESCE(m.full_name, 'Top Level') AS manager
FROM employees e
LEFT JOIN departments d ON d.id = e.department_id
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;

-- Assets assigned to each employee (including unassigned assets)
SELECT
    a.asset_tag,
    a.category,
    a.status,
    COALESCE(e.full_name, 'Unassigned') AS owner
FROM assets a
LEFT JOIN employees e ON e.id = a.assigned_to
ORDER BY a.asset_tag;

-- ---------------------------------------------------------------------
-- 8. SUBQUERY & CTE (Common Table Expression)
-- ---------------------------------------------------------------------
-- Employees earning above average salary
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;

-- Total asset value per employee using a CTE
WITH employee_asset_totals AS (
    SELECT
        assigned_to AS employee_id,
        COUNT(*) AS total_assets,
        SUM(purchase_cost) AS total_value
    FROM assets
    WHERE assigned_to IS NOT NULL
    GROUP BY assigned_to
)
SELECT
    e.full_name,
    COALESCE(t.total_assets, 0) AS total_assets,
    COALESCE(t.total_value, 0) AS total_value
FROM employees e
LEFT JOIN employee_asset_totals t ON t.employee_id = e.id
ORDER BY total_value DESC;

-- ---------------------------------------------------------------------
-- 9. WINDOW FUNCTIONS
-- ---------------------------------------------------------------------
-- Rank employees by salary within each department
SELECT
    d.name AS department,
    e.full_name,
    e.salary,
    RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS dept_salary_rank,
    SUM(e.salary) OVER (PARTITION BY d.id) AS dept_total_salary
FROM employees e
JOIN departments d ON d.id = e.department_id
ORDER BY d.name, dept_salary_rank;

-- Running total of asset spend over time
SELECT
    purchased_at,
    asset_tag,
    purchase_cost,
    SUM(purchase_cost) OVER (ORDER BY purchased_at, id) AS running_total_spend
FROM assets
ORDER BY purchased_at, id;

-- ---------------------------------------------------------------------
-- 10. CASE WHEN & INDEXES
-- ---------------------------------------------------------------------
SELECT
    asset_tag,
    purchase_cost,
    CASE
        WHEN purchase_cost >= 100000 THEN 'High Value'
        WHEN purchase_cost >= 50000  THEN 'Mid Value'
        ELSE 'Standard'
    END AS value_tier
FROM assets
ORDER BY purchase_cost DESC;

CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_employees_dept ON employees(department_id);

-- ---------------------------------------------------------------------
-- 11. PRACTICE EXERCISES (Try writing queries for these!)
-- ---------------------------------------------------------------------
-- Q1: List all employees who have NO assets assigned.
-- Q2: Find the second highest salary in the employees table.
-- Q3: Show each department's total asset purchase cost.
-- Q4: Count how many assets were purchased in each year.
-- Q5: Find the most expensive asset in each category.
