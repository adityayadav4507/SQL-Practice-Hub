import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

interface TableSchema {
  tableName: string;
  columns: { name: string; type: string }[];
  rows: string[][];
}

interface Question {
  orderNum: number;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  description: string;
  hint: string | null;
  tablesJson: TableSchema[];
  expectedSql: string;
  setupSql: string;
  schemaName: string;
}

const questions: Question[] = [
  // ============ EASY ============
  {
    orderNum: 1,
    title: "Recyclable and Low Fat Products",
    difficulty: "easy",
    topic: "Select",
    description: `Table: Products

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| product_id  | int     |
| low_fats    | enum    |
| recyclable  | enum    |
+-------------+---------+

product_id is the primary key for this table.
low_fats is an ENUM of type ('Y', 'N') where 'Y' means this product is low fat and 'N' means it is not.
recyclable is an ENUM of type ('Y', 'N') where 'Y' means this product is recyclable and 'N' means it is not.

Write a solution to find the ids of products that are both low fat and recyclable.

Return the result table in any order.`,
    hint: "Use WHERE clause with AND condition to filter on both columns.",
    tablesJson: [
      {
        tableName: "Products",
        columns: [
          { name: "product_id", type: "int" },
          { name: "low_fats", type: "enum('Y','N')" },
          { name: "recyclable", type: "enum('Y','N')" },
        ],
        rows: [
          ["0", "Y", "N"],
          ["1", "Y", "Y"],
          ["2", "N", "Y"],
          ["3", "Y", "Y"],
          ["4", "N", "N"],
        ],
      },
    ],
    expectedSql: `SELECT product_id FROM products WHERE low_fats = 'Y' AND recyclable = 'Y'`,
    schemaName: "q1",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q1;
      DROP TABLE IF EXISTS q1.products;
      CREATE TABLE q1.products (
        product_id INT PRIMARY KEY,
        low_fats CHAR(1) NOT NULL,
        recyclable CHAR(1) NOT NULL
      );
      INSERT INTO q1.products VALUES
        (0,'Y','N'),(1,'Y','Y'),(2,'N','Y'),(3,'Y','Y'),(4,'N','N');
    `,
  },
  {
    orderNum: 2,
    title: "Find Customer Referee",
    difficulty: "easy",
    topic: "Select",
    description: `Table: Customer

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| name        | varchar |
| referee_id  | int     |
+-------------+---------+

id is the primary key column for this table.
Each row of this table indicates the id of a customer, their name, and the id of the customer who referred them.

Find the names of the customers that are not referred by the customer with id = 2.

Return the result table in any order.`,
    hint: "Remember that NULL != 2 is also NULL in SQL — use IS NULL check.",
    tablesJson: [
      {
        tableName: "Customer",
        columns: [
          { name: "id", type: "int" },
          { name: "name", type: "varchar" },
          { name: "referee_id", type: "int" },
        ],
        rows: [
          ["1", "Will", "null"],
          ["2", "Jane", "null"],
          ["3", "Alex", "2"],
          ["4", "Bill", "null"],
          ["5", "Zack", "1"],
          ["6", "Mark", "2"],
        ],
      },
    ],
    expectedSql: `SELECT name FROM customer WHERE referee_id != 2 OR referee_id IS NULL`,
    schemaName: "q2",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q2;
      DROP TABLE IF EXISTS q2.customer;
      CREATE TABLE q2.customer (
        id INT PRIMARY KEY,
        name VARCHAR(25),
        referee_id INT
      );
      INSERT INTO q2.customer VALUES
        (1,'Will',NULL),(2,'Jane',NULL),(3,'Alex',2),(4,'Bill',NULL),(5,'Zack',1),(6,'Mark',2);
    `,
  },
  {
    orderNum: 3,
    title: "Big Countries",
    difficulty: "easy",
    topic: "Select",
    description: `Table: World

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| name        | varchar |
| continent   | varchar |
| area        | int     |
| population  | int     |
| gdp         | bigint  |
+-------------+---------+

name is the primary key column for this table.

A country is big if it has an area of at least 3,000,000 km² or a population of at least 25,000,000.

Write a solution to find the name, population, and area of the big countries.

Return the result table in any order.`,
    hint: "Use OR to combine two conditions in your WHERE clause.",
    tablesJson: [
      {
        tableName: "World",
        columns: [
          { name: "name", type: "varchar" },
          { name: "continent", type: "varchar" },
          { name: "area", type: "int" },
          { name: "population", type: "int" },
          { name: "gdp", type: "bigint" },
        ],
        rows: [
          ["Afghanistan", "Asia", "652230", "25500100", "20343000000"],
          ["Albania", "Europe", "28748", "2831741", "12960000000"],
          ["Algeria", "Africa", "2381741", "37100000", "188681000000"],
          ["Andorra", "Europe", "468", "78115", "3712000000"],
          ["Angola", "Africa", "1246700", "20609294", "100990000000"],
        ],
      },
    ],
    expectedSql: `SELECT name, population, area FROM world WHERE area >= 3000000 OR population >= 25000000`,
    schemaName: "q3",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q3;
      DROP TABLE IF EXISTS q3.world;
      CREATE TABLE q3.world (
        name VARCHAR(100) PRIMARY KEY,
        continent VARCHAR(100),
        area INT,
        population INT,
        gdp BIGINT
      );
      INSERT INTO q3.world VALUES
        ('Afghanistan','Asia',652230,25500100,20343000000),
        ('Albania','Europe',28748,2831741,12960000000),
        ('Algeria','Africa',2381741,37100000,188681000000),
        ('Andorra','Europe',468,78115,3712000000),
        ('Angola','Africa',1246700,20609294,100990000000);
    `,
  },
  {
    orderNum: 4,
    title: "Article Views I",
    difficulty: "easy",
    topic: "Select",
    description: `Table: Views

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| article_id    | int     |
| author_id     | int     |
| viewer_id     | int     |
| view_date     | date    |
+---------------+---------+

There is no primary key for this table (it may have duplicate rows). Each row indicates that some viewer viewed an article written by some author on some date.
Note that equal author_id and viewer_id indicate the same person.

Write a solution to find all the authors that viewed at least one of their own articles.

Return the result table sorted by id in ascending order.`,
    hint: "When author_id equals viewer_id, the author viewed their own article. Use DISTINCT.",
    tablesJson: [
      {
        tableName: "Views",
        columns: [
          { name: "article_id", type: "int" },
          { name: "author_id", type: "int" },
          { name: "viewer_id", type: "int" },
          { name: "view_date", type: "date" },
        ],
        rows: [
          ["1", "3", "5", "2019-08-01"],
          ["1", "3", "6", "2019-08-02"],
          ["2", "7", "7", "2019-08-01"],
          ["2", "7", "6", "2019-08-02"],
          ["4", "7", "1", "2019-07-22"],
          ["3", "4", "4", "2019-07-21"],
          ["3", "4", "4", "2019-07-21"],
        ],
      },
    ],
    expectedSql: `SELECT DISTINCT author_id AS id FROM views WHERE author_id = viewer_id ORDER BY id`,
    schemaName: "q4",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q4;
      DROP TABLE IF EXISTS q4.views;
      CREATE TABLE q4.views (
        article_id INT,
        author_id INT,
        viewer_id INT,
        view_date DATE
      );
      INSERT INTO q4.views VALUES
        (1,3,5,'2019-08-01'),(1,3,6,'2019-08-02'),(2,7,7,'2019-08-01'),
        (2,7,6,'2019-08-02'),(4,7,1,'2019-07-22'),(3,4,4,'2019-07-21'),(3,4,4,'2019-07-21');
    `,
  },
  {
    orderNum: 5,
    title: "Invalid Tweets",
    difficulty: "easy",
    topic: "Select",
    description: `Table: Tweets

+----------------+---------+
| Column Name    | Type    |
+----------------+---------+
| tweet_id       | int     |
| content        | varchar |
+----------------+---------+

tweet_id is the primary key for this table.
This table contains all the tweets in a social media app.

Write a solution to find the IDs of the invalid tweets. A tweet is invalid if the number of characters used in the content of the tweet is strictly greater than 15.

Return the result table in any order.`,
    hint: "Use the LENGTH() function to count characters in a string.",
    tablesJson: [
      {
        tableName: "Tweets",
        columns: [
          { name: "tweet_id", type: "int" },
          { name: "content", type: "varchar" },
        ],
        rows: [
          ["1", "Vote for Biden"],
          ["2", "Let us Make America Great Again!"],
        ],
      },
    ],
    expectedSql: `SELECT tweet_id FROM tweets WHERE LENGTH(content) > 15`,
    schemaName: "q5",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q5;
      DROP TABLE IF EXISTS q5.tweets;
      CREATE TABLE q5.tweets (
        tweet_id INT PRIMARY KEY,
        content VARCHAR(500)
      );
      INSERT INTO q5.tweets VALUES
        (1,'Vote for Biden'),(2,'Let us Make America Great Again!');
    `,
  },
  {
    orderNum: 6,
    title: "Replace Employee ID With The Unique Identifier",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Employees

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| id            | int     |
| name          | varchar |
+---------------+---------+

id is the primary key for this table.
Each row contains the id and the name of an employee in a company.

Table: EmployeeUNI

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| id            | int     |
| unique_id     | int     |
+---------------+---------+

(id, unique_id) is the primary key for this table.
Each row contains the id and the corresponding unique id of an employee in the company.

Write a solution to show the unique ID of each user. If a user does not have a unique ID replace just show null.

Return the result table in any order.`,
    hint: "Use LEFT JOIN to keep all employees even if they don't have a unique_id.",
    tablesJson: [
      {
        tableName: "Employees",
        columns: [
          { name: "id", type: "int" },
          { name: "name", type: "varchar" },
        ],
        rows: [["1", "Alice"], ["7", "Bob"], ["11", "Meir"], ["90", "Winston"], ["3", "Jonathan"]],
      },
      {
        tableName: "EmployeeUNI",
        columns: [
          { name: "id", type: "int" },
          { name: "unique_id", type: "int" },
        ],
        rows: [["3", "1"], ["11", "2"], ["90", "3"]],
      },
    ],
    expectedSql: `SELECT eu.unique_id, e.name FROM employees e LEFT JOIN employeeuni eu ON e.id = eu.id`,
    schemaName: "q6",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q6;
      DROP TABLE IF EXISTS q6.employeeuni;
      DROP TABLE IF EXISTS q6.employees;
      CREATE TABLE q6.employees (id INT PRIMARY KEY, name VARCHAR(20));
      CREATE TABLE q6.employeeuni (id INT, unique_id INT, PRIMARY KEY(id, unique_id));
      INSERT INTO q6.employees VALUES (1,'Alice'),(7,'Bob'),(11,'Meir'),(90,'Winston'),(3,'Jonathan');
      INSERT INTO q6.employeeuni VALUES (3,1),(11,2),(90,3);
    `,
  },
  {
    orderNum: 7,
    title: "Product Sales Analysis I",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Sales

+-------------+-------+
| Column Name | Type  |
+-------------+-------+
| sale_id     | int   |
| product_id  | int   |
| year        | int   |
| quantity    | int   |
| price       | int   |
+-------------+-------+

(sale_id, year) is the primary key of this table.
product_id is a foreign key to the Product table.

Table: Product

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| product_id   | int     |
| product_name | varchar |
+--------------+---------+

product_id is the primary key of this table.

Write a solution to report the product_name, year, and price for each sale_id in the Sales table.

Return the resulting table in any order.`,
    hint: "JOIN the two tables on product_id.",
    tablesJson: [
      {
        tableName: "Sales",
        columns: [
          { name: "sale_id", type: "int" },
          { name: "product_id", type: "int" },
          { name: "year", type: "int" },
          { name: "quantity", type: "int" },
          { name: "price", type: "int" },
        ],
        rows: [["1", "100", "2008", "10", "5000"], ["2", "100", "2009", "12", "5000"], ["7", "200", "2011", "15", "9000"]],
      },
      {
        tableName: "Product",
        columns: [
          { name: "product_id", type: "int" },
          { name: "product_name", type: "varchar" },
        ],
        rows: [["100", "Nokia"], ["200", "Apple"], ["300", "Samsung"]],
      },
    ],
    expectedSql: `SELECT p.product_name, s.year, s.price FROM sales s JOIN product p ON s.product_id = p.product_id`,
    schemaName: "q7",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q7;
      DROP TABLE IF EXISTS q7.sales;
      DROP TABLE IF EXISTS q7.product;
      CREATE TABLE q7.product (product_id INT PRIMARY KEY, product_name VARCHAR(40));
      CREATE TABLE q7.sales (sale_id INT, product_id INT REFERENCES q7.product(product_id), year INT, quantity INT, price INT, PRIMARY KEY(sale_id, year));
      INSERT INTO q7.product VALUES (100,'Nokia'),(200,'Apple'),(300,'Samsung');
      INSERT INTO q7.sales VALUES (1,100,2008,10,5000),(2,100,2009,12,5000),(7,200,2011,15,9000);
    `,
  },
  {
    orderNum: 8,
    title: "Customer Who Visited but Did Not Make Any Transactions",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Visits

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| visit_id    | int     |
| customer_id | int     |
+-------------+---------+

visit_id is the primary key for this table.

Table: Transactions

+----------------+---------+
| Column Name    | Type    |
+----------------+---------+
| transaction_id | int     |
| visit_id       | int     |
| amount         | int     |
+----------------+---------+

transaction_id is the primary key for this table.

Write a solution to find the IDs of the users who visited without making any transactions and the number of times they made these types of visits.

Return the result table sorted by customer_id.`,
    hint: "Use LEFT JOIN and filter for rows where there's no matching transaction (IS NULL).",
    tablesJson: [
      {
        tableName: "Visits",
        columns: [
          { name: "visit_id", type: "int" },
          { name: "customer_id", type: "int" },
        ],
        rows: [["1", "23"], ["2", "9"], ["4", "30"], ["5", "54"], ["6", "96"], ["7", "54"], ["8", "54"]],
      },
      {
        tableName: "Transactions",
        columns: [
          { name: "transaction_id", type: "int" },
          { name: "visit_id", type: "int" },
          { name: "amount", type: "int" },
        ],
        rows: [["2", "5", "310"], ["3", "5", "300"], ["9", "5", "200"], ["12", "1", "910"], ["13", "2", "970"]],
      },
    ],
    expectedSql: `SELECT v.customer_id, COUNT(*) AS count_no_trans FROM visits v LEFT JOIN transactions t ON v.visit_id = t.visit_id WHERE t.transaction_id IS NULL GROUP BY v.customer_id`,
    schemaName: "q8",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q8;
      DROP TABLE IF EXISTS q8.transactions;
      DROP TABLE IF EXISTS q8.visits;
      CREATE TABLE q8.visits (visit_id INT PRIMARY KEY, customer_id INT);
      CREATE TABLE q8.transactions (transaction_id INT PRIMARY KEY, visit_id INT, amount INT);
      INSERT INTO q8.visits VALUES (1,23),(2,9),(4,30),(5,54),(6,96),(7,54),(8,54);
      INSERT INTO q8.transactions VALUES (2,5,310),(3,5,300),(9,5,200),(12,1,910),(13,2,970);
    `,
  },
  {
    orderNum: 9,
    title: "Rising Temperature",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Weather

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| id            | int     |
| recordDate    | date    |
| temperature   | int     |
+---------------+---------+

id is the primary key for this table.

Write a solution to find all dates' id with higher temperatures compared to its previous dates (yesterday).

Return the result table in any order.`,
    hint: "Self-join the table and use a date interval to compare consecutive days.",
    tablesJson: [
      {
        tableName: "Weather",
        columns: [
          { name: "id", type: "int" },
          { name: "recordDate", type: "date" },
          { name: "temperature", type: "int" },
        ],
        rows: [["1", "2015-01-01", "10"], ["2", "2015-01-02", "25"], ["3", "2015-01-03", "20"], ["4", "2015-01-04", "30"]],
      },
    ],
    expectedSql: `SELECT w1.id FROM weather w1 JOIN weather w2 ON w1.recorddate = w2.recorddate + INTERVAL '1 day' WHERE w1.temperature > w2.temperature`,
    schemaName: "q9",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q9;
      DROP TABLE IF EXISTS q9.weather;
      CREATE TABLE q9.weather (id INT PRIMARY KEY, recorddate DATE, temperature INT);
      INSERT INTO q9.weather VALUES (1,'2015-01-01',10),(2,'2015-01-02',25),(3,'2015-01-03',20),(4,'2015-01-04',30);
    `,
  },
  {
    orderNum: 10,
    title: "Average Time of Process per Machine",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Activity

+----------------+---------+
| Column Name    | Type    |
+----------------+---------+
| machine_id     | int     |
| process_id     | int     |
| activity_type  | enum    |
| timestamp      | float   |
+----------------+---------+

The table shows the user activities for a factory website.
(machine_id, process_id, activity_type) is the primary key.
activity_type is an ENUM of ('start', 'end').

There is a factory website that has several machines each running the same number of processes. Write a solution to find the average time each machine takes to complete a process.

The time to complete a process is the 'end' timestamp minus the 'start' timestamp. The average time is calculated by the total time to complete every process on the machine divided by the number of processes that were run.

The resulting table should have the machine_id along with the average time as processing_time, rounded to 3 decimal places.

Return the result table in any order.`,
    hint: "Self-join on machine_id and process_id to match start and end rows.",
    tablesJson: [
      {
        tableName: "Activity",
        columns: [
          { name: "machine_id", type: "int" },
          { name: "process_id", type: "int" },
          { name: "activity_type", type: "enum" },
          { name: "timestamp", type: "float" },
        ],
        rows: [
          ["0", "0", "start", "0.712"],
          ["0", "0", "end", "1.520"],
          ["0", "1", "start", "3.140"],
          ["0", "1", "end", "4.120"],
          ["1", "0", "start", "0.550"],
          ["1", "0", "end", "1.550"],
          ["1", "1", "start", "0.430"],
          ["1", "1", "end", "1.420"],
          ["2", "0", "start", "4.100"],
          ["2", "0", "end", "4.512"],
          ["2", "1", "start", "2.500"],
          ["2", "1", "end", "5.000"],
        ],
      },
    ],
    expectedSql: `SELECT a.machine_id, ROUND(AVG(b.timestamp - a.timestamp)::numeric, 3) AS processing_time FROM activity a JOIN activity b ON a.machine_id = b.machine_id AND a.process_id = b.process_id AND a.activity_type = 'start' AND b.activity_type = 'end' GROUP BY a.machine_id`,
    schemaName: "q10",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q10;
      DROP TABLE IF EXISTS q10.activity;
      CREATE TABLE q10.activity (machine_id INT, process_id INT, activity_type VARCHAR(10), timestamp FLOAT, PRIMARY KEY(machine_id, process_id, activity_type));
      INSERT INTO q10.activity VALUES
        (0,0,'start',0.712),(0,0,'end',1.520),(0,1,'start',3.140),(0,1,'end',4.120),
        (1,0,'start',0.550),(1,0,'end',1.550),(1,1,'start',0.430),(1,1,'end',1.420),
        (2,0,'start',4.100),(2,0,'end',4.512),(2,1,'start',2.500),(2,1,'end',5.000);
    `,
  },
  {
    orderNum: 11,
    title: "Employee Bonus",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Employee

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| empId       | int     |
| name        | varchar |
| supervisor  | int     |
| salary      | int     |
+-------------+---------+

empId is the column with unique values for this table.

Table: Bonus

+-------------+------+
| Column Name | Type |
+-------------+------+
| empId       | int  |
| bonus       | int  |
+-------------+------+

empId is the column with unique values for this table.
empId is a foreign key to empId from the Employee table.

Write a solution to report the name and bonus amount of each employee with a bonus less than 1000.

Return the result table in any order.`,
    hint: "Use LEFT JOIN to include employees with no bonus (NULL < 1000 is false, so handle NULLs explicitly).",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [
          { name: "empId", type: "int" },
          { name: "name", type: "varchar" },
          { name: "supervisor", type: "int" },
          { name: "salary", type: "int" },
        ],
        rows: [["3", "Brad", "null", "4000"], ["1", "John", "3", "1000"], ["2", "Dan", "3", "2000"], ["4", "Thomas", "3", "4000"]],
      },
      {
        tableName: "Bonus",
        columns: [
          { name: "empId", type: "int" },
          { name: "bonus", type: "int" },
        ],
        rows: [["2", "500"], ["4", "2000"]],
      },
    ],
    expectedSql: `SELECT e.name, b.bonus FROM employee e LEFT JOIN bonus b ON e.empid = b.empid WHERE b.bonus < 1000 OR b.bonus IS NULL`,
    schemaName: "q11",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q11;
      DROP TABLE IF EXISTS q11.bonus;
      DROP TABLE IF EXISTS q11.employee;
      CREATE TABLE q11.employee (empid INT PRIMARY KEY, name VARCHAR(20), supervisor INT, salary INT);
      CREATE TABLE q11.bonus (empid INT PRIMARY KEY REFERENCES q11.employee(empid), bonus INT);
      INSERT INTO q11.employee VALUES (3,'Brad',NULL,4000),(1,'John',3,1000),(2,'Dan',3,2000),(4,'Thomas',3,4000);
      INSERT INTO q11.bonus VALUES (2,500),(4,2000);
    `,
  },
  {
    orderNum: 12,
    title: "Students and Examinations",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Students

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| student_id    | int     |
| student_name  | varchar |
+---------------+---------+

Table: Subjects

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| subject_name | varchar |
+--------------+---------+

Table: Examinations

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| student_id   | int     |
| subject_name | varchar |
+--------------+---------+

Write a solution to find the number of times each student attended each exam.

Return the result table ordered by student_id and subject_name.`,
    hint: "CROSS JOIN students and subjects to get all combinations, then LEFT JOIN with examinations.",
    tablesJson: [
      {
        tableName: "Students",
        columns: [{ name: "student_id", type: "int" }, { name: "student_name", type: "varchar" }],
        rows: [["1", "Alice"], ["2", "Bob"], ["13", "John"], ["6", "Alex"]],
      },
      {
        tableName: "Subjects",
        columns: [{ name: "subject_name", type: "varchar" }],
        rows: [["Math"], ["Physics"], ["Programming"]],
      },
      {
        tableName: "Examinations",
        columns: [{ name: "student_id", type: "int" }, { name: "subject_name", type: "varchar" }],
        rows: [["1","Math"],["1","Physics"],["1","Programming"],["2","Programming"],["1","Physics"],["1","Math"]],
      },
    ],
    expectedSql: `SELECT s.student_id, s.student_name, sub.subject_name, COUNT(e.student_id) AS attended_exams FROM students s CROSS JOIN subjects sub LEFT JOIN examinations e ON s.student_id = e.student_id AND sub.subject_name = e.subject_name GROUP BY s.student_id, s.student_name, sub.subject_name ORDER BY s.student_id, sub.subject_name`,
    schemaName: "q12",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q12;
      DROP TABLE IF EXISTS q12.examinations;
      DROP TABLE IF EXISTS q12.students;
      DROP TABLE IF EXISTS q12.subjects;
      CREATE TABLE q12.students (student_id INT PRIMARY KEY, student_name VARCHAR(20));
      CREATE TABLE q12.subjects (subject_name VARCHAR(20) PRIMARY KEY);
      CREATE TABLE q12.examinations (student_id INT, subject_name VARCHAR(20));
      INSERT INTO q12.students VALUES (1,'Alice'),(2,'Bob'),(13,'John'),(6,'Alex');
      INSERT INTO q12.subjects VALUES ('Math'),('Physics'),('Programming');
      INSERT INTO q12.examinations VALUES (1,'Math'),(1,'Physics'),(1,'Programming'),(2,'Programming'),(1,'Physics'),(1,'Math');
    `,
  },
  {
    orderNum: 13,
    title: "Managers with at Least 5 Direct Reports",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Employee

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| name        | varchar |
| department  | varchar |
| managerId   | int     |
+-------------+---------+

id is the primary key column for this table.

Write a solution to find managers with at least five direct reports.

Return the result table in any order.`,
    hint: "Group by managerId, filter with HAVING COUNT(*) >= 5, then join back to get the manager's name.",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [
          { name: "id", type: "int" },
          { name: "name", type: "varchar" },
          { name: "department", type: "varchar" },
          { name: "managerId", type: "int" },
        ],
        rows: [
          ["101", "John", "A", "null"],
          ["102", "Dan", "A", "101"],
          ["103", "James", "A", "101"],
          ["104", "Amy", "A", "101"],
          ["105", "Anne", "A", "101"],
          ["106", "Ron", "B", "101"],
        ],
      },
    ],
    expectedSql: `SELECT e.name FROM employee e WHERE e.id IN (SELECT managerid FROM employee GROUP BY managerid HAVING COUNT(*) >= 5)`,
    schemaName: "q13",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q13;
      DROP TABLE IF EXISTS q13.employee;
      CREATE TABLE q13.employee (id INT PRIMARY KEY, name VARCHAR(30), department VARCHAR(5), managerid INT);
      INSERT INTO q13.employee VALUES
        (101,'John','A',NULL),(102,'Dan','A',101),(103,'James','A',101),
        (104,'Amy','A',101),(105,'Anne','A',101),(106,'Ron','B',101);
    `,
  },
  {
    orderNum: 14,
    title: "Confirmation Rate",
    difficulty: "easy",
    topic: "Basic Joins",
    description: `Table: Signups

+----------------+----------+
| Column Name    | Type     |
+----------------+----------+
| user_id        | int      |
| time_stamp     | datetime |
+----------------+----------+

Table: Confirmations

+----------------+----------+
| Column Name    | Type     |
+----------------+----------+
| user_id        | int      |
| time_stamp     | datetime |
| action         | ENUM     |
+----------------+----------+

action is an ENUM ('confirmed', 'timeout').

The confirmation rate of a user is the number of 'confirmed' messages divided by the total number of requested confirmation messages. If a user did not request any confirmation messages, the confirmation rate is 0. Round the result to two decimal places.

Write a solution to find the confirmation rate of each user.

Return the result table in any order.`,
    hint: "Use LEFT JOIN and AVG with CASE WHEN to compute confirmation rate.",
    tablesJson: [
      {
        tableName: "Signups",
        columns: [{ name: "user_id", type: "int" }, { name: "time_stamp", type: "datetime" }],
        rows: [["3","2020-03-21 10:16:13"],["7","2020-01-04 13:57:59"],["2","2020-07-29 23:09:44"],["6","2020-12-09 10:39:37"]],
      },
      {
        tableName: "Confirmations",
        columns: [{ name: "user_id", type: "int" }, { name: "time_stamp", type: "datetime" }, { name: "action", type: "enum" }],
        rows: [["3","2021-01-06 03:30:46","timeout"],["3","2021-07-14 14:00:00","timeout"],["7","2021-06-12 11:57:29","confirmed"],["7","2021-06-13 12:58:28","confirmed"],["7","2021-06-14 13:59:27","confirmed"],["2","2021-01-22 00:00:00","confirmed"],["2","2021-02-28 23:59:59","timeout"]],
      },
    ],
    expectedSql: `SELECT s.user_id, ROUND(AVG(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END), 2) AS confirmation_rate FROM signups s LEFT JOIN confirmations c ON s.user_id = c.user_id GROUP BY s.user_id`,
    schemaName: "q14",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q14;
      DROP TABLE IF EXISTS q14.confirmations;
      DROP TABLE IF EXISTS q14.signups;
      CREATE TABLE q14.signups (user_id INT PRIMARY KEY, time_stamp TIMESTAMP);
      CREATE TABLE q14.confirmations (user_id INT, time_stamp TIMESTAMP, action VARCHAR(10));
      INSERT INTO q14.signups VALUES (3,'2020-03-21 10:16:13'),(7,'2020-01-04 13:57:59'),(2,'2020-07-29 23:09:44'),(6,'2020-12-09 10:39:37');
      INSERT INTO q14.confirmations VALUES
        (3,'2021-01-06 03:30:46','timeout'),(3,'2021-07-14 14:00:00','timeout'),
        (7,'2021-06-12 11:57:29','confirmed'),(7,'2021-06-13 12:58:28','confirmed'),(7,'2021-06-14 13:59:27','confirmed'),
        (2,'2021-01-22 00:00:00','confirmed'),(2,'2021-02-28 23:59:59','timeout');
    `,
  },
  {
    orderNum: 15,
    title: "Not Boring Movies",
    difficulty: "easy",
    topic: "Sorting and Grouping",
    description: `Table: Cinema

+----------------+----------+
| Column Name    | Type     |
+----------------+----------+
| id             | int      |
| movie          | varchar  |
| description    | varchar  |
| rating         | float    |
+----------------+----------+

id is the primary key for this table.

Write a solution to report the movies with an odd-numbered ID and a description that is not "boring".

Return the result table ordered by rating in descending order.`,
    hint: "Use the modulo operator (%) to check for odd IDs, and != to exclude 'boring'.",
    tablesJson: [
      {
        tableName: "Cinema",
        columns: [
          { name: "id", type: "int" },
          { name: "movie", type: "varchar" },
          { name: "description", type: "varchar" },
          { name: "rating", type: "float" },
        ],
        rows: [["1","War","great 3D","8.9"],["2","Science","fiction","8.5"],["3","irish","boring","6.2"],["4","Ice song","Fantacy","8.6"],["5","House card","Interesting","9.1"]],
      },
    ],
    expectedSql: `SELECT id, movie, description, rating FROM cinema WHERE id % 2 = 1 AND description != 'boring' ORDER BY rating DESC`,
    schemaName: "q15",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q15;
      DROP TABLE IF EXISTS q15.cinema;
      CREATE TABLE q15.cinema (id INT PRIMARY KEY, movie VARCHAR(255), description VARCHAR(255), rating FLOAT);
      INSERT INTO q15.cinema VALUES
        (1,'War','great 3D',8.9),(2,'Science','fiction',8.5),(3,'irish','boring',6.2),(4,'Ice song','Fantacy',8.6),(5,'House card','Interesting',9.1);
    `,
  },
  // ============ MEDIUM ============
  {
    orderNum: 16,
    title: "Average Selling Price",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Prices

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| product_id    | int     |
| start_date    | date    |
| end_date      | date    |
| price         | int     |
+---------------+---------+

(product_id, start_date, end_date) is the primary key for this table. Each row indicates the price during a period for this product.

Table: UnitsSold

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| product_id    | int     |
| purchase_date | date    |
| units         | int     |
+---------------+---------+

Write a solution to find the average selling price for each product. average_price should be rounded to 2 decimal places. If a product does not have any sold units, its average selling price is 0.

Return the result table in any order.`,
    hint: "Use LEFT JOIN matching purchase_date between start_date and end_date, then use SUM(price * units) / SUM(units).",
    tablesJson: [
      {
        tableName: "Prices",
        columns: [{ name: "product_id", type: "int" }, { name: "start_date", type: "date" }, { name: "end_date", type: "date" }, { name: "price", type: "int" }],
        rows: [["1","2019-02-17","2019-02-28","5"],["1","2019-03-01","2019-03-22","20"],["2","2019-02-01","2019-02-20","15"],["2","2019-02-21","2019-03-31","30"]],
      },
      {
        tableName: "UnitsSold",
        columns: [{ name: "product_id", type: "int" }, { name: "purchase_date", type: "date" }, { name: "units", type: "int" }],
        rows: [["1","2019-02-25","100"],["1","2019-03-01","15"],["2","2019-02-10","200"],["2","2019-03-22","30"]],
      },
    ],
    expectedSql: `SELECT p.product_id, ROUND(COALESCE(SUM(p.price * u.units)::numeric / NULLIF(SUM(u.units), 0), 0), 2) AS average_price FROM prices p LEFT JOIN unitssold u ON p.product_id = u.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date GROUP BY p.product_id`,
    schemaName: "q16",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q16;
      DROP TABLE IF EXISTS q16.unitssold;
      DROP TABLE IF EXISTS q16.prices;
      CREATE TABLE q16.prices (product_id INT, start_date DATE, end_date DATE, price INT, PRIMARY KEY(product_id, start_date, end_date));
      CREATE TABLE q16.unitssold (product_id INT, purchase_date DATE, units INT);
      INSERT INTO q16.prices VALUES (1,'2019-02-17','2019-02-28',5),(1,'2019-03-01','2019-03-22',20),(2,'2019-02-01','2019-02-20',15),(2,'2019-02-21','2019-03-31',30);
      INSERT INTO q16.unitssold VALUES (1,'2019-02-25',100),(1,'2019-03-01',15),(2,'2019-02-10',200),(2,'2019-03-22',30);
    `,
  },
  {
    orderNum: 17,
    title: "Project Employees I",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Project

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| project_id  | int     |
| employee_id | int     |
+-------------+---------+

(project_id, employee_id) is the primary key of this table.

Table: Employee

+------------------+---------+
| Column Name      | Type    |
+------------------+---------+
| employee_id      | int     |
| name             | varchar |
| experience_years | int     |
+------------------+---------+

Write a solution to report the average experience years of all the employees for each project, rounded to 2 decimal places.

Return the result table in any order.`,
    hint: "JOIN the tables, GROUP BY project_id, and use AVG(experience_years).",
    tablesJson: [
      {
        tableName: "Project",
        columns: [{ name: "project_id", type: "int" }, { name: "employee_id", type: "int" }],
        rows: [["1","1"],["1","2"],["1","3"],["2","1"],["2","4"]],
      },
      {
        tableName: "Employee",
        columns: [{ name: "employee_id", type: "int" }, { name: "name", type: "varchar" }, { name: "experience_years", type: "int" }],
        rows: [["1","Khaled","3"],["2","Ali","2"],["3","John","1"],["4","Doe","2"]],
      },
    ],
    expectedSql: `SELECT p.project_id, ROUND(AVG(e.experience_years)::numeric, 2) AS average_years FROM project p JOIN employee e ON p.employee_id = e.employee_id GROUP BY p.project_id`,
    schemaName: "q17",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q17;
      DROP TABLE IF EXISTS q17.project;
      DROP TABLE IF EXISTS q17.employee;
      CREATE TABLE q17.employee (employee_id INT PRIMARY KEY, name VARCHAR(20), experience_years INT);
      CREATE TABLE q17.project (project_id INT, employee_id INT REFERENCES q17.employee(employee_id), PRIMARY KEY(project_id, employee_id));
      INSERT INTO q17.employee VALUES (1,'Khaled',3),(2,'Ali',2),(3,'John',1),(4,'Doe',2);
      INSERT INTO q17.project VALUES (1,1),(1,2),(1,3),(2,1),(2,4);
    `,
  },
  {
    orderNum: 18,
    title: "Queries Quality and Percentage",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Queries

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| query_name  | varchar |
| result      | varchar |
| position    | int     |
| rating      | int     |
+-------------+---------+

There is no primary key for this table. This table may have duplicate rows.

We define query quality as: The average of the ratio between query rating and its position.
We define poor query percentage as: The percentage of all queries with rating less than 3.

Write a solution to find each query_name, the quality and poor_query_percentage.

Both quality and poor_query_percentage should be rounded to 2 decimal places.

Return the result table in any order.`,
    hint: "Use AVG for quality and AVG(CASE WHEN rating < 3 THEN 100.0 ELSE 0 END) for poor percentage.",
    tablesJson: [
      {
        tableName: "Queries",
        columns: [{ name: "query_name", type: "varchar" }, { name: "result", type: "varchar" }, { name: "position", type: "int" }, { name: "rating", type: "int" }],
        rows: [["Dog","Golden Retriever","1","5"],["Dog","German Shepherd","2","5"],["Dog","Mule","200","1"],["Cat","Shirazi","5","2"],["Cat","Siamese","3","3"],["Cat","Sphynx","7","4"]],
      },
    ],
    expectedSql: `SELECT query_name, ROUND(AVG(rating::numeric / position), 2) AS quality, ROUND(AVG(CASE WHEN rating < 3 THEN 100.0 ELSE 0 END), 2) AS poor_query_percentage FROM queries WHERE query_name IS NOT NULL GROUP BY query_name`,
    schemaName: "q18",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q18;
      DROP TABLE IF EXISTS q18.queries;
      CREATE TABLE q18.queries (query_name VARCHAR(30), result VARCHAR(50), position INT, rating INT);
      INSERT INTO q18.queries VALUES ('Dog','Golden Retriever',1,5),('Dog','German Shepherd',2,5),('Dog','Mule',200,1),('Cat','Shirazi',5,2),('Cat','Siamese',3,3),('Cat','Sphynx',7,4);
    `,
  },
  {
    orderNum: 19,
    title: "Monthly Transactions I",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Transactions

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| id            | int     |
| country       | varchar |
| state         | enum    |
| amount        | int     |
| trans_date    | date    |
+---------------+---------+

state is an ENUM of the type ('approved', 'declined').

Write an SQL query to find for each month and country, the number of transactions and their total amount, the number of approved transactions and their total amount.

Return the result table in any order.`,
    hint: "Use DATE_FORMAT or TO_CHAR to extract year-month, and conditional aggregation (CASE WHEN) for approved counts/amounts.",
    tablesJson: [
      {
        tableName: "Transactions",
        columns: [{ name: "id", type: "int" }, { name: "country", type: "varchar" }, { name: "state", type: "enum" }, { name: "amount", type: "int" }, { name: "trans_date", type: "date" }],
        rows: [["121","US","approved","1000","2018-12-18"],["122","US","declined","2000","2018-12-19"],["123","US","approved","2000","2019-01-01"],["124","DE","approved","2000","2019-01-07"]],
      },
    ],
    expectedSql: `SELECT TO_CHAR(trans_date, 'YYYY-MM') AS month, country, COUNT(*) AS trans_count, SUM(amount) AS trans_total_amount, SUM(CASE WHEN state = 'approved' THEN 1 ELSE 0 END) AS approved_count, SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END) AS approved_total_amount FROM transactions GROUP BY TO_CHAR(trans_date, 'YYYY-MM'), country`,
    schemaName: "q19",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q19;
      DROP TABLE IF EXISTS q19.transactions;
      CREATE TABLE q19.transactions (id INT PRIMARY KEY, country VARCHAR(10), state VARCHAR(10), amount INT, trans_date DATE);
      INSERT INTO q19.transactions VALUES (121,'US','approved',1000,'2018-12-18'),(122,'US','declined',2000,'2018-12-19'),(123,'US','approved',2000,'2019-01-01'),(124,'DE','approved',2000,'2019-01-07');
    `,
  },
  {
    orderNum: 20,
    title: "Immediate Food Delivery II",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Delivery

+-----------------------------+---------+
| Column Name                 | Type    |
+-----------------------------+---------+
| delivery_id                 | int     |
| customer_id                 | int     |
| order_date                  | date    |
| customer_pref_delivery_date | date    |
+-----------------------------+---------+

delivery_id is the primary key.

If the customer's preferred delivery date is the same as the order date, then the order is called immediate; otherwise, it is called scheduled.

The first order of a customer is the order with the earliest order date. It is guaranteed that a customer has precisely one first order.

Write a solution to find the percentage of immediate orders in the first orders of all customers, rounded to 2 decimal places.`,
    hint: "Use a subquery to find the first order date per customer, then filter and compute the percentage.",
    tablesJson: [
      {
        tableName: "Delivery",
        columns: [{ name: "delivery_id", type: "int" }, { name: "customer_id", type: "int" }, { name: "order_date", type: "date" }, { name: "customer_pref_delivery_date", type: "date" }],
        rows: [["1","1","2019-08-01","2019-08-02"],["2","2","2019-08-02","2019-08-02"],["3","1","2019-08-11","2019-08-12"],["4","3","2019-08-24","2019-08-24"],["5","3","2019-08-21","2019-08-22"],["6","2","2019-08-11","2019-08-13"],["7","4","2019-08-09","2019-08-09"]],
      },
    ],
    expectedSql: `SELECT ROUND(100.0 * SUM(CASE WHEN order_date = customer_pref_delivery_date THEN 1 ELSE 0 END) / COUNT(*), 2) AS immediate_percentage FROM delivery WHERE (customer_id, order_date) IN (SELECT customer_id, MIN(order_date) FROM delivery GROUP BY customer_id)`,
    schemaName: "q20",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q20;
      DROP TABLE IF EXISTS q20.delivery;
      CREATE TABLE q20.delivery (delivery_id INT PRIMARY KEY, customer_id INT, order_date DATE, customer_pref_delivery_date DATE);
      INSERT INTO q20.delivery VALUES (1,1,'2019-08-01','2019-08-02'),(2,2,'2019-08-02','2019-08-02'),(3,1,'2019-08-11','2019-08-12'),(4,3,'2019-08-24','2019-08-24'),(5,3,'2019-08-21','2019-08-22'),(6,2,'2019-08-11','2019-08-13'),(7,4,'2019-08-09','2019-08-09');
    `,
  },
  {
    orderNum: 21,
    title: "Game Play Analysis IV",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Activity

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| player_id    | int     |
| device_id    | int     |
| event_date   | date    |
| games_played | int     |
+--------------+---------+

(player_id, event_date) is the primary key of this table.

Write a solution to report the fraction of players that logged in again on the day after the day they first logged in, rounded to 2 decimal places. In other words, count the number of players that logged in for at least two consecutive days starting from their first login date, then divide that by the total number of players.`,
    hint: "Find each player's first login date, then check if they also logged in on first_date + 1 day.",
    tablesJson: [
      {
        tableName: "Activity",
        columns: [{ name: "player_id", type: "int" }, { name: "device_id", type: "int" }, { name: "event_date", type: "date" }, { name: "games_played", type: "int" }],
        rows: [["1","2","2016-03-01","5"],["1","2","2016-03-02","6"],["2","3","2017-06-25","1"],["3","1","2016-03-02","0"],["3","4","2018-07-03","5"]],
      },
    ],
    expectedSql: `SELECT ROUND(COUNT(DISTINCT a.player_id)::numeric / (SELECT COUNT(DISTINCT player_id) FROM activity), 2) AS fraction FROM activity a WHERE (a.player_id, a.event_date) IN (SELECT player_id, MIN(event_date) + INTERVAL '1 day' FROM activity GROUP BY player_id)`,
    schemaName: "q21",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q21;
      DROP TABLE IF EXISTS q21.activity;
      CREATE TABLE q21.activity (player_id INT, device_id INT, event_date DATE, games_played INT, PRIMARY KEY(player_id, event_date));
      INSERT INTO q21.activity VALUES (1,2,'2016-03-01',5),(1,2,'2016-03-02',6),(2,3,'2017-06-25',1),(3,1,'2016-03-02',0),(3,4,'2018-07-03',5);
    `,
  },
  {
    orderNum: 22,
    title: "Number of Unique Subjects Taught by Each Teacher",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Teacher

+-------------+------+
| Column Name | Type |
+-------------+------+
| teacher_id  | int  |
| subject_id  | int  |
| dept_id     | int  |
+-------------+------+

(subject_id, dept_id) is the primary key for this table.

Write a solution to calculate the number of unique subjects each teacher teaches in the university.

Return the result table in any order.`,
    hint: "GROUP BY teacher_id and use COUNT(DISTINCT subject_id).",
    tablesJson: [
      {
        tableName: "Teacher",
        columns: [{ name: "teacher_id", type: "int" }, { name: "subject_id", type: "int" }, { name: "dept_id", type: "int" }],
        rows: [["1","2","3"],["1","2","4"],["1","3","3"],["2","1","1"],["2","2","1"],["2","3","1"],["2","4","1"]],
      },
    ],
    expectedSql: `SELECT teacher_id, COUNT(DISTINCT subject_id) AS cnt FROM teacher GROUP BY teacher_id`,
    schemaName: "q22",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q22;
      DROP TABLE IF EXISTS q22.teacher;
      CREATE TABLE q22.teacher (teacher_id INT, subject_id INT, dept_id INT, PRIMARY KEY(subject_id, dept_id));
      INSERT INTO q22.teacher VALUES (1,2,3),(1,2,4),(1,3,3),(2,1,1),(2,2,1),(2,3,1),(2,4,1);
    `,
  },
  {
    orderNum: 23,
    title: "User Activity for the Past 30 Days I",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Activity

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| user_id       | int     |
| session_id    | int     |
| activity_date | date    |
| activity_type | enum    |
+---------------+---------+

activity_type is an ENUM of ('open_session', 'end_session', 'scroll_down', 'send_message').

Write a solution to find the daily active user count for a period of 30 days ending 2019-07-27 inclusively. A user was active on someday if they made at least one activity on that day.

Return the result table in any order.`,
    hint: "Filter the date range, then GROUP BY activity_date and COUNT(DISTINCT user_id).",
    tablesJson: [
      {
        tableName: "Activity",
        columns: [{ name: "user_id", type: "int" }, { name: "session_id", type: "int" }, { name: "activity_date", type: "date" }, { name: "activity_type", type: "enum" }],
        rows: [["1","1","2019-07-20","open_session"],["1","1","2019-07-20","scroll_down"],["1","1","2019-07-20","end_session"],["2","4","2019-07-20","open_session"],["2","4","2019-07-21","send_message"],["2","4","2019-07-21","end_session"],["3","2","2019-07-21","open_session"],["3","2","2019-07-21","send_message"],["3","2","2019-07-21","end_session"],["4","3","2019-06-25","open_session"],["4","3","2019-06-25","end_session"]],
      },
    ],
    expectedSql: `SELECT activity_date AS day, COUNT(DISTINCT user_id) AS active_users FROM activity WHERE activity_date BETWEEN '2019-06-28' AND '2019-07-27' GROUP BY activity_date`,
    schemaName: "q23",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q23;
      DROP TABLE IF EXISTS q23.activity;
      CREATE TABLE q23.activity (user_id INT, session_id INT, activity_date DATE, activity_type VARCHAR(20));
      INSERT INTO q23.activity VALUES
        (1,1,'2019-07-20','open_session'),(1,1,'2019-07-20','scroll_down'),(1,1,'2019-07-20','end_session'),
        (2,4,'2019-07-20','open_session'),(2,4,'2019-07-21','send_message'),(2,4,'2019-07-21','end_session'),
        (3,2,'2019-07-21','open_session'),(3,2,'2019-07-21','send_message'),(3,2,'2019-07-21','end_session'),
        (4,3,'2019-06-25','open_session'),(4,3,'2019-06-25','end_session');
    `,
  },
  {
    orderNum: 24,
    title: "Classes More Than 5 Students",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Courses

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| student     | varchar |
| class       | varchar |
+-------------+---------+

(student, class) is the primary key (combination of columns with unique values) for this table.

Write a solution to find all the classes that have at least five students.

Return the result table in any order.`,
    hint: "GROUP BY class and use HAVING COUNT(student) >= 5.",
    tablesJson: [
      {
        tableName: "Courses",
        columns: [{ name: "student", type: "varchar" }, { name: "class", type: "varchar" }],
        rows: [["A","Math"],["B","English"],["C","Math"],["D","Biology"],["E","Math"],["F","Computer"],["G","Math"],["H","Math"],["I","Math"]],
      },
    ],
    expectedSql: `SELECT class FROM courses GROUP BY class HAVING COUNT(student) >= 5`,
    schemaName: "q24",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q24;
      DROP TABLE IF EXISTS q24.courses;
      CREATE TABLE q24.courses (student VARCHAR(10), class VARCHAR(10), PRIMARY KEY(student, class));
      INSERT INTO q24.courses VALUES ('A','Math'),('B','English'),('C','Math'),('D','Biology'),('E','Math'),('F','Computer'),('G','Math'),('H','Math'),('I','Math');
    `,
  },
  {
    orderNum: 25,
    title: "Find Followers Count",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Followers

+-------------+------+
| Column Name | Type |
+-------------+------+
| user_id     | int  |
| follower_id | int  |
+-------------+------+

(user_id, follower_id) is the primary key for this table.

Write a solution that will, for each user, return the number of followers.

Return the result table ordered by user_id in ascending order.`,
    hint: "GROUP BY user_id and COUNT(follower_id), then ORDER BY user_id.",
    tablesJson: [
      {
        tableName: "Followers",
        columns: [{ name: "user_id", type: "int" }, { name: "follower_id", type: "int" }],
        rows: [["0","1"],["1","0"],["2","0"],["2","1"]],
      },
    ],
    expectedSql: `SELECT user_id, COUNT(follower_id) AS followers_count FROM followers GROUP BY user_id ORDER BY user_id`,
    schemaName: "q25",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q25;
      DROP TABLE IF EXISTS q25.followers;
      CREATE TABLE q25.followers (user_id INT, follower_id INT, PRIMARY KEY(user_id, follower_id));
      INSERT INTO q25.followers VALUES (0,1),(1,0),(2,0),(2,1);
    `,
  },
  {
    orderNum: 26,
    title: "Biggest Single Number",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: MyNumbers

+-------------+------+
| Column Name | Type |
+-------------+------+
| num         | int  |
+-------------+------+

This table may contain duplicates (i.e., there is no primary key for this table in SQL).

A single number is a number that appeared only once in the MyNumbers table.

Find the largest single number. If there is no single number, report null.`,
    hint: "Filter numbers appearing once, then use MAX(). Handle the case where no such number exists.",
    tablesJson: [
      {
        tableName: "MyNumbers",
        columns: [{ name: "num", type: "int" }],
        rows: [["8"],["8"],["3"],["3"],["1"],["4"],["5"],["6"]],
      },
    ],
    expectedSql: `SELECT MAX(num) AS num FROM mynumbers GROUP BY num HAVING COUNT(*) = 1 ORDER BY num DESC LIMIT 1`,
    schemaName: "q26",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q26;
      DROP TABLE IF EXISTS q26.mynumbers;
      CREATE TABLE q26.mynumbers (num INT);
      INSERT INTO q26.mynumbers VALUES (8),(8),(3),(3),(1),(4),(5),(6);
    `,
  },
  {
    orderNum: 27,
    title: "Customers Who Bought All Products",
    difficulty: "medium",
    topic: "Sorting and Grouping",
    description: `Table: Customer

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| customer_id | int     |
| product_key | int     |
+-------------+---------+

There is no primary key for this table. It may contain duplicates.

Table: Product

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| product_key | int     |
+-------------+---------+

product_key is the primary key of this table.

Write a solution to report the customer ids from the Customer table that bought all the products in the Product table.

Return the result table in any order.`,
    hint: "GROUP BY customer_id and compare COUNT(DISTINCT product_key) to the total number of products.",
    tablesJson: [
      {
        tableName: "Customer",
        columns: [{ name: "customer_id", type: "int" }, { name: "product_key", type: "int" }],
        rows: [["1","5"],["2","6"],["3","5"],["3","6"],["1","6"]],
      },
      {
        tableName: "Product",
        columns: [{ name: "product_key", type: "int" }],
        rows: [["5"],["6"]],
      },
    ],
    expectedSql: `SELECT customer_id FROM customer GROUP BY customer_id HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM product)`,
    schemaName: "q27",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q27;
      DROP TABLE IF EXISTS q27.customer;
      DROP TABLE IF EXISTS q27.product;
      CREATE TABLE q27.product (product_key INT PRIMARY KEY);
      CREATE TABLE q27.customer (customer_id INT, product_key INT REFERENCES q27.product(product_key));
      INSERT INTO q27.product VALUES (5),(6);
      INSERT INTO q27.customer VALUES (1,5),(2,6),(3,5),(3,6),(1,6);
    `,
  },
  {
    orderNum: 28,
    title: "The Number of Employees Which Report to Each Employee",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Employees

+-------------+----------+
| Column Name | Type     |
+-------------+----------+
| employee_id | int      |
| name        | varchar  |
| reports_to  | int      |
| age         | int      |
+-------------+----------+

employee_id is the primary key for this table.

For this problem, we will consider a manager an employee that has at least 1 other employee reporting to them.

Write a solution to report the ids and the names of all managers, the number of employees who report directly to them, and the average age of the reports rounded to the nearest integer.

Return the result table ordered by employee_id.`,
    hint: "Self-join on reports_to = employee_id, GROUP BY manager, and use ROUND(AVG(age)).",
    tablesJson: [
      {
        tableName: "Employees",
        columns: [{ name: "employee_id", type: "int" }, { name: "name", type: "varchar" }, { name: "reports_to", type: "int" }, { name: "age", type: "int" }],
        rows: [["9","Hercy","null","43"],["6","Alice","9","41"],["4","Bob","9","36"],["2","Winston","null","37"]],
      },
    ],
    expectedSql: `SELECT m.employee_id, m.name, COUNT(e.employee_id) AS reports_count, ROUND(AVG(e.age)) AS average_age FROM employees m JOIN employees e ON e.reports_to = m.employee_id GROUP BY m.employee_id, m.name ORDER BY m.employee_id`,
    schemaName: "q28",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q28;
      DROP TABLE IF EXISTS q28.employees;
      CREATE TABLE q28.employees (employee_id INT PRIMARY KEY, name VARCHAR(20), reports_to INT, age INT);
      INSERT INTO q28.employees VALUES (9,'Hercy',NULL,43),(6,'Alice',9,41),(4,'Bob',9,36),(2,'Winston',NULL,37);
    `,
  },
  {
    orderNum: 29,
    title: "Primary Department for Each Employee",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Employee

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| employee_id   | int     |
| department_id | int     |
| primary_flag  | varchar |
+---------------+---------+

(employee_id, department_id) is the primary key. primary_flag is an ENUM ('Y', 'N').

Employees can belong to multiple departments. When the employee joins other departments, they need to decide which department is their primary department. Note that when an employee belongs to only one department, their primary column is 'N'.

Write a solution to report all the employees with their primary department. For employees who belong to one department, report their only department.

Return the result table in any order.`,
    hint: "Use UNION: employees with primary_flag='Y', plus employees who appear only once.",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [{ name: "employee_id", type: "int" }, { name: "department_id", type: "int" }, { name: "primary_flag", type: "varchar" }],
        rows: [["1","1","N"],["2","1","Y"],["2","2","N"],["3","3","N"],["4","2","N"],["4","3","Y"],["4","4","N"]],
      },
    ],
    expectedSql: `SELECT employee_id, department_id FROM employee WHERE primary_flag = 'Y' UNION SELECT employee_id, department_id FROM employee GROUP BY employee_id, department_id HAVING COUNT(*) OVER (PARTITION BY employee_id) = 1`,
    schemaName: "q29",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q29;
      DROP TABLE IF EXISTS q29.employee;
      CREATE TABLE q29.employee (employee_id INT, department_id INT, primary_flag VARCHAR(1), PRIMARY KEY(employee_id, department_id));
      INSERT INTO q29.employee VALUES (1,1,'N'),(2,1,'Y'),(2,2,'N'),(3,3,'N'),(4,2,'N'),(4,3,'Y'),(4,4,'N');
    `,
  },
  {
    orderNum: 30,
    title: "Triangle Judgement",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Triangle

+-------------+------+
| Column Name | Type |
+-------------+------+
| x           | int  |
| y           | int  |
| z           | int  |
+-------------+------+

Each row of this table contains the lengths of three line segments.

Report for every three line segments whether they can form a triangle.

Return the result table in any order.`,
    hint: "Use a CASE WHEN expression. A triangle is valid when the sum of any two sides is greater than the third side.",
    tablesJson: [
      {
        tableName: "Triangle",
        columns: [{ name: "x", type: "int" }, { name: "y", type: "int" }, { name: "z", type: "int" }],
        rows: [["13","15","30"],["10","20","15"]],
      },
    ],
    expectedSql: `SELECT x, y, z, CASE WHEN x + y > z AND x + z > y AND y + z > x THEN 'Yes' ELSE 'No' END AS triangle FROM triangle`,
    schemaName: "q30",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q30;
      DROP TABLE IF EXISTS q30.triangle;
      CREATE TABLE q30.triangle (x INT, y INT, z INT);
      INSERT INTO q30.triangle VALUES (13,15,30),(10,20,15);
    `,
  },
  {
    orderNum: 31,
    title: "Consecutive Numbers",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Logs

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| num         | varchar |
+-------------+---------+

id is the primary key for this table. id is an autoincrement column.

Find all numbers that appear at least three times consecutively.

Return the result table in any order.`,
    hint: "Self-join the table three times, or use LAG/LEAD window functions to look at adjacent rows.",
    tablesJson: [
      {
        tableName: "Logs",
        columns: [{ name: "id", type: "int" }, { name: "num", type: "varchar" }],
        rows: [["1","1"],["2","1"],["3","1"],["4","2"],["5","1"],["6","2"],["7","2"]],
      },
    ],
    expectedSql: `SELECT DISTINCT l1.num AS ConsecutiveNums FROM logs l1 JOIN logs l2 ON l1.id + 1 = l2.id AND l1.num = l2.num JOIN logs l3 ON l2.id + 1 = l3.id AND l2.num = l3.num`,
    schemaName: "q31",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q31;
      DROP TABLE IF EXISTS q31.logs;
      CREATE TABLE q31.logs (id INT PRIMARY KEY, num VARCHAR(10));
      INSERT INTO q31.logs VALUES (1,'1'),(2,'1'),(3,'1'),(4,'2'),(5,'1'),(6,'2'),(7,'2');
    `,
  },
  {
    orderNum: 32,
    title: "Product Price at a Given Date",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Products

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| product_id    | int     |
| new_price     | int     |
| change_date   | date    |
+---------------+---------+

(product_id, change_date) is the primary key for this table.

Write a solution to find the prices of all products on 2019-08-16. Assume the price of all products before any change is 10.

Return the result table in any order.`,
    hint: "For each product, find the latest price change on or before 2019-08-16. If none exists, price is 10.",
    tablesJson: [
      {
        tableName: "Products",
        columns: [{ name: "product_id", type: "int" }, { name: "new_price", type: "int" }, { name: "change_date", type: "date" }],
        rows: [["1","20","2019-08-14"],["2","50","2019-08-14"],["1","30","2019-08-15"],["1","35","2019-08-16"],["2","65","2019-08-17"],["3","20","2019-08-18"]],
      },
    ],
    expectedSql: `SELECT p.product_id, COALESCE((SELECT new_price FROM products WHERE product_id = p.product_id AND change_date <= '2019-08-16' ORDER BY change_date DESC LIMIT 1), 10) AS price FROM (SELECT DISTINCT product_id FROM products) p`,
    schemaName: "q32",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q32;
      DROP TABLE IF EXISTS q32.products;
      CREATE TABLE q32.products (product_id INT, new_price INT, change_date DATE, PRIMARY KEY(product_id, change_date));
      INSERT INTO q32.products VALUES (1,20,'2019-08-14'),(2,50,'2019-08-14'),(1,30,'2019-08-15'),(1,35,'2019-08-16'),(2,65,'2019-08-17'),(3,20,'2019-08-18');
    `,
  },
  {
    orderNum: 33,
    title: "Last Person to Fit in the Bus",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Queue

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| person_id   | int     |
| person_name | varchar |
| weight      | int     |
| turn        | int     |
+-------------+---------+

person_id is the primary key column for this table.
turn determines the order of which the people will board the bus; turn 1 denotes the first to board and turn n denotes the last to board.
The bus has a weight limit of 1000 kilograms.

Write a solution to find the person_name of the last person that can fit on the bus without exceeding the weight limit.`,
    hint: "Use a window function SUM(weight) OVER (ORDER BY turn) to compute running total, then find the last person where cumulative sum <= 1000.",
    tablesJson: [
      {
        tableName: "Queue",
        columns: [{ name: "person_id", type: "int" }, { name: "person_name", type: "varchar" }, { name: "weight", type: "int" }, { name: "turn", type: "int" }],
        rows: [["5","Alice","250","1"],["4","Bob","175","5"],["3","Alex","350","2"],["6","John Cena","400","3"],["1","Winston","500","6"],["2","Marie","200","4"]],
      },
    ],
    expectedSql: `SELECT person_name FROM (SELECT person_name, SUM(weight) OVER (ORDER BY turn) AS cumulative_weight FROM queue) t WHERE cumulative_weight <= 1000 ORDER BY cumulative_weight DESC LIMIT 1`,
    schemaName: "q33",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q33;
      DROP TABLE IF EXISTS q33.queue;
      CREATE TABLE q33.queue (person_id INT PRIMARY KEY, person_name VARCHAR(30), weight INT, turn INT);
      INSERT INTO q33.queue VALUES (5,'Alice',250,1),(4,'Bob',175,5),(3,'Alex',350,2),(6,'John Cena',400,3),(1,'Winston',500,6),(2,'Marie',200,4);
    `,
  },
  {
    orderNum: 34,
    title: "Count Salary Categories",
    difficulty: "medium",
    topic: "Advanced Select and Joins",
    description: `Table: Accounts

+-------------+------+
| Column Name | Type |
+-------------+------+
| account_id  | int  |
| income      | int  |
+-------------+------+

account_id is the primary key for this table.

Write a solution to calculate the number of bank accounts for each salary category. The salary categories are:
- "Low Salary": All the salaries strictly less than $20000.
- "Average Salary": All the salaries in the inclusive range [$20000, $50000].
- "High Salary": All the salaries strictly greater than $50000.

The result table must contain all three categories. If there are no accounts in a category, return 0.

Return the result table in any order.`,
    hint: "Use UNION ALL or conditional aggregation to cover all three categories, even when some have 0 accounts.",
    tablesJson: [
      {
        tableName: "Accounts",
        columns: [{ name: "account_id", type: "int" }, { name: "income", type: "int" }],
        rows: [["3","108939"],["2","12747"],["8","87709"],["6","91796"]],
      },
    ],
    expectedSql: `SELECT 'Low Salary' AS category, COUNT(*) AS accounts_count FROM accounts WHERE income < 20000 UNION ALL SELECT 'Average Salary', COUNT(*) FROM accounts WHERE income BETWEEN 20000 AND 50000 UNION ALL SELECT 'High Salary', COUNT(*) FROM accounts WHERE income > 50000`,
    schemaName: "q34",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q34;
      DROP TABLE IF EXISTS q34.accounts;
      CREATE TABLE q34.accounts (account_id INT PRIMARY KEY, income INT);
      INSERT INTO q34.accounts VALUES (3,108939),(2,12747),(8,87709),(6,91796);
    `,
  },
  {
    orderNum: 35,
    title: "Exchange Seats",
    difficulty: "medium",
    topic: "Subqueries",
    description: `Table: Seat

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| student     | varchar |
+-------------+---------+

id is the primary key column for this table.
id is a continuous increment.

Write a solution to swap the seat id of every two consecutive students. If the number of students is odd, the id of the last student is not swapped.

Return the result table ordered by id in ascending order.`,
    hint: "Use CASE WHEN: if id is odd swap with id+1, if even swap with id-1. Handle the last odd row.",
    tablesJson: [
      {
        tableName: "Seat",
        columns: [{ name: "id", type: "int" }, { name: "student", type: "varchar" }],
        rows: [["1","Abbot"],["2","Doris"],["3","Emerson"],["4","Green"],["5","Jeames"]],
      },
    ],
    expectedSql: `SELECT CASE WHEN id % 2 = 1 AND id + 1 <= (SELECT MAX(id) FROM seat) THEN id + 1 WHEN id % 2 = 0 THEN id - 1 ELSE id END AS id, student FROM seat ORDER BY id`,
    schemaName: "q35",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q35;
      DROP TABLE IF EXISTS q35.seat;
      CREATE TABLE q35.seat (id INT PRIMARY KEY, student VARCHAR(20));
      INSERT INTO q35.seat VALUES (1,'Abbot'),(2,'Doris'),(3,'Emerson'),(4,'Green'),(5,'Jeames');
    `,
  },
  // ============ HARD ============
  {
    orderNum: 36,
    title: "Movie Rating",
    difficulty: "hard",
    topic: "Subqueries",
    description: `Table: Movies

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| movie_id      | int     |
| title         | varchar |
+---------------+---------+

Table: Users

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| user_id       | int     |
| name          | varchar |
+---------------+---------+

Table: MovieRating

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| movie_id      | int     |
| user_id       | int     |
| rating        | int     |
| created_at    | date    |
+---------------+---------+

Write a solution to:
- Find the name of the user who has rated the greatest number of movies. In case of a tie, return the lexicographically smaller user name.
- Find the movie name with the highest average rating in February 2020. In case of a tie, return the lexicographically smaller movie name.

Return the result in two separate rows.`,
    hint: "Use UNION ALL of two subqueries, each ordered appropriately. Use LIMIT 1 in each.",
    tablesJson: [
      {
        tableName: "Movies",
        columns: [{ name: "movie_id", type: "int" }, { name: "title", type: "varchar" }],
        rows: [["1","Avengers"],["2","Frozen 2"],["3","Joker"]],
      },
      {
        tableName: "Users",
        columns: [{ name: "user_id", type: "int" }, { name: "name", type: "varchar" }],
        rows: [["1","Daniel"],["2","Monica"],["3","Maria"],["4","James"]],
      },
      {
        tableName: "MovieRating",
        columns: [{ name: "movie_id", type: "int" }, { name: "user_id", type: "int" }, { name: "rating", type: "int" }, { name: "created_at", type: "date" }],
        rows: [["1","1","3","2020-01-12"],["1","2","4","2020-02-11"],["1","3","2","2020-02-12"],["1","4","1","2020-01-01"],["2","1","5","2020-02-17"],["2","2","2","2020-02-01"],["2","3","2","2020-03-01"],["3","1","3","2020-02-22"],["3","2","4","2020-02-25"]],
      },
    ],
    expectedSql: `(SELECT u.name AS results FROM movierating mr JOIN users u ON mr.user_id = u.user_id GROUP BY u.name ORDER BY COUNT(*) DESC, u.name LIMIT 1) UNION ALL (SELECT m.title FROM movierating mr JOIN movies m ON mr.movie_id = m.movie_id WHERE TO_CHAR(mr.created_at, 'YYYY-MM') = '2020-02' GROUP BY m.title ORDER BY AVG(mr.rating) DESC, m.title LIMIT 1)`,
    schemaName: "q36",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q36;
      DROP TABLE IF EXISTS q36.movierating;
      DROP TABLE IF EXISTS q36.movies;
      DROP TABLE IF EXISTS q36.users;
      CREATE TABLE q36.movies (movie_id INT PRIMARY KEY, title VARCHAR(30));
      CREATE TABLE q36.users (user_id INT PRIMARY KEY, name VARCHAR(30));
      CREATE TABLE q36.movierating (movie_id INT REFERENCES q36.movies(movie_id), user_id INT REFERENCES q36.users(user_id), rating INT, created_at DATE, PRIMARY KEY(movie_id, user_id));
      INSERT INTO q36.movies VALUES (1,'Avengers'),(2,'Frozen 2'),(3,'Joker');
      INSERT INTO q36.users VALUES (1,'Daniel'),(2,'Monica'),(3,'Maria'),(4,'James');
      INSERT INTO q36.movierating VALUES (1,1,3,'2020-01-12'),(1,2,4,'2020-02-11'),(1,3,2,'2020-02-12'),(1,4,1,'2020-01-01'),(2,1,5,'2020-02-17'),(2,2,2,'2020-02-01'),(2,3,2,'2020-03-01'),(3,1,3,'2020-02-22'),(3,2,4,'2020-02-25');
    `,
  },
  {
    orderNum: 37,
    title: "Restaurant Growth",
    difficulty: "hard",
    topic: "Subqueries",
    description: `Table: Customer

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| customer_id   | int     |
| name          | varchar |
| visited_on    | date    |
| amount        | int     |
+---------------+---------+

(customer_id, visited_on) is the primary key.

You are the restaurant owner and you want to analyze a possible expansion (there will be at least one customer every day).

Compute the moving average of how much the customer paid in a 7-day window (including the current day and the 6 days before). average_amount should be rounded to 2 decimal places.

Return result table ordered by visited_on in ascending order.`,
    hint: "Use a subquery or window function to sum amounts over the past 7 days, ensuring the window covers at least 7 days.",
    tablesJson: [
      {
        tableName: "Customer",
        columns: [{ name: "customer_id", type: "int" }, { name: "name", type: "varchar" }, { name: "visited_on", type: "date" }, { name: "amount", type: "int" }],
        rows: [["1","Jhon","2019-01-01","100"],["2","Daniel","2019-01-02","110"],["3","Jade","2019-01-03","120"],["4","Khaled","2019-01-04","130"],["5","Winston","2019-01-05","110"],["6","Elvis","2019-01-06","140"],["7","Anna","2019-01-07","150"],["8","Maria","2019-01-08","80"],["9","Jaze","2019-01-09","110"],["1","Jhon","2019-01-10","130"],["3","Jade","2019-01-10","150"]],
      },
    ],
    expectedSql: `SELECT visited_on, amount, average_amount FROM (SELECT visited_on, SUM(amount) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS amount, ROUND(AVG(amount) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS average_amount, ROW_NUMBER() OVER (ORDER BY visited_on) AS rn FROM (SELECT visited_on, SUM(amount) AS amount FROM customer GROUP BY visited_on) daily) t WHERE rn >= 7 ORDER BY visited_on`,
    schemaName: "q37",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q37;
      DROP TABLE IF EXISTS q37.customer;
      CREATE TABLE q37.customer (customer_id INT, name VARCHAR(20), visited_on DATE, amount INT, PRIMARY KEY(customer_id, visited_on));
      INSERT INTO q37.customer VALUES
        (1,'Jhon','2019-01-01',100),(2,'Daniel','2019-01-02',110),(3,'Jade','2019-01-03',120),
        (4,'Khaled','2019-01-04',130),(5,'Winston','2019-01-05',110),(6,'Elvis','2019-01-06',140),
        (7,'Anna','2019-01-07',150),(8,'Maria','2019-01-08',80),(9,'Jaze','2019-01-09',110),
        (1,'Jhon','2019-01-10',130),(3,'Jade','2019-01-10',150);
    `,
  },
  {
    orderNum: 38,
    title: "Friend Requests II: Who Has the Most Friends",
    difficulty: "hard",
    topic: "Subqueries",
    description: `Table: RequestAccepted

+----------------+----------+
| Column Name    | Type     |
+----------------+----------+
| requester_id   | int      |
| accepter_id    | int      |
| accept_date    | date     |
+----------------+----------+

(requester_id, accepter_id) is the primary key for this table.

Write a solution to find the people who have the most friends and the most friends number. It is guaranteed there is only one person with the most friends.`,
    hint: "UNION ALL of (requester_id) and (accepter_id) to get all friend relationships, then COUNT and find the max.",
    tablesJson: [
      {
        tableName: "RequestAccepted",
        columns: [{ name: "requester_id", type: "int" }, { name: "accepter_id", type: "int" }, { name: "accept_date", type: "date" }],
        rows: [["1","2","2016-06-03"],["1","3","2016-06-08"],["2","3","2016-06-08"],["3","4","2016-06-09"]],
      },
    ],
    expectedSql: `SELECT id, COUNT(*) AS num FROM (SELECT requester_id AS id FROM requestaccepted UNION ALL SELECT accepter_id AS id FROM requestaccepted) t GROUP BY id ORDER BY num DESC LIMIT 1`,
    schemaName: "q38",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q38;
      DROP TABLE IF EXISTS q38.requestaccepted;
      CREATE TABLE q38.requestaccepted (requester_id INT, accepter_id INT, accept_date DATE, PRIMARY KEY(requester_id, accepter_id));
      INSERT INTO q38.requestaccepted VALUES (1,2,'2016-06-03'),(1,3,'2016-06-08'),(2,3,'2016-06-08'),(3,4,'2016-06-09');
    `,
  },
  {
    orderNum: 39,
    title: "Investments in 2016",
    difficulty: "hard",
    topic: "Subqueries",
    description: `Table: Insurance

+-------------+-------+
| Column Name | Type  |
+-------------+-------+
| pid         | int   |
| tiv_2015    | float |
| tiv_2016    | float |
| lat         | float |
| lon         | float |
+-------------+-------+

pid is the primary key. Each row contains info about one policy holder. tiv_2015 is the total investment in 2015. tiv_2016 is the total investment in 2016. lat and lon are the latitude and longitude of the city.

Write a solution to report the sum of all total investment values in 2016 (tiv_2016), for all policyholders who:
- have the same tiv_2015 value as one or more other policyholders, and
- are not located in the same city as any other policyholder (i.e., the (lat, lon) attribute pairs must be unique).

Round tiv_2016 to two decimal places.`,
    hint: "Filter rows where tiv_2015 appears more than once AND (lat, lon) is unique.",
    tablesJson: [
      {
        tableName: "Insurance",
        columns: [{ name: "pid", type: "int" }, { name: "tiv_2015", type: "float" }, { name: "tiv_2016", type: "float" }, { name: "lat", type: "float" }, { name: "lon", type: "float" }],
        rows: [["1","10","5","10","10"],["2","20","20","20","20"],["3","10","30","20","20"],["4","10","40","40","40"]],
      },
    ],
    expectedSql: `SELECT ROUND(SUM(tiv_2016)::numeric, 2) AS tiv_2016 FROM insurance WHERE tiv_2015 IN (SELECT tiv_2015 FROM insurance GROUP BY tiv_2015 HAVING COUNT(*) > 1) AND (lat, lon) IN (SELECT lat, lon FROM insurance GROUP BY lat, lon HAVING COUNT(*) = 1)`,
    schemaName: "q39",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q39;
      DROP TABLE IF EXISTS q39.insurance;
      CREATE TABLE q39.insurance (pid INT PRIMARY KEY, tiv_2015 FLOAT, tiv_2016 FLOAT, lat FLOAT, lon FLOAT);
      INSERT INTO q39.insurance VALUES (1,10,5,10,10),(2,20,20,20,20),(3,10,30,20,20),(4,10,40,40,40);
    `,
  },
  {
    orderNum: 40,
    title: "Department Top Three Salaries",
    difficulty: "hard",
    topic: "Advanced Select and Joins",
    description: `Table: Employee

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| id           | int     |
| name         | varchar |
| salary       | int     |
| departmentId | int     |
+--------------+---------+

Table: Department

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| name        | varchar |
+-------------+---------+

A company's executives are interested in seeing who earns the most money in each of the company's departments. A high earner in a department is an employee who has a salary in the top three unique salaries for that department.

Write a solution to find the employees who are high earners in each of the departments.

Return the result table in any order.`,
    hint: "Use DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) and filter where rank <= 3.",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [{ name: "id", type: "int" }, { name: "name", type: "varchar" }, { name: "salary", type: "int" }, { name: "departmentId", type: "int" }],
        rows: [["1","Joe","85000","1"],["2","Henry","80000","2"],["3","Sam","60000","2"],["4","Max","90000","1"],["5","Janet","69000","1"],["6","Randy","85000","1"],["7","Will","70000","1"]],
      },
      {
        tableName: "Department",
        columns: [{ name: "id", type: "int" }, { name: "name", type: "varchar" }],
        rows: [["1","IT"],["2","Sales"]],
      },
    ],
    expectedSql: `SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM (SELECT *, DENSE_RANK() OVER (PARTITION BY departmentid ORDER BY salary DESC) AS dr FROM employee) e JOIN department d ON e.departmentid = d.id WHERE dr <= 3`,
    schemaName: "q40",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q40;
      DROP TABLE IF EXISTS q40.employee;
      DROP TABLE IF EXISTS q40.department;
      CREATE TABLE q40.department (id INT PRIMARY KEY, name VARCHAR(30));
      CREATE TABLE q40.employee (id INT PRIMARY KEY, name VARCHAR(30), salary INT, departmentid INT REFERENCES q40.department(id));
      INSERT INTO q40.department VALUES (1,'IT'),(2,'Sales');
      INSERT INTO q40.employee VALUES (1,'Joe',85000,1),(2,'Henry',80000,2),(3,'Sam',60000,2),(4,'Max',90000,1),(5,'Janet',69000,1),(6,'Randy',85000,1),(7,'Will',70000,1);
    `,
  },
  {
    orderNum: 41,
    title: "Second Highest Salary",
    difficulty: "hard",
    topic: "Subqueries",
    description: `Table: Employee

+-------------+------+
| Column Name | Type |
+-------------+------+
| id          | int  |
| salary      | int  |
+-------------+------+

id is the primary key column for this table.

Write a solution to find the second highest distinct salary from the Employee table. If there is no second highest salary, return null.`,
    hint: "Use LIMIT/OFFSET or a subquery excluding the MAX salary. Wrap in a SELECT to return NULL when no result exists.",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [{ name: "id", type: "int" }, { name: "salary", type: "int" }],
        rows: [["1","100"],["2","200"],["3","300"]],
      },
    ],
    expectedSql: `SELECT (SELECT DISTINCT salary FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 1) AS SecondHighestSalary`,
    schemaName: "q41",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q41;
      DROP TABLE IF EXISTS q41.employee;
      CREATE TABLE q41.employee (id INT PRIMARY KEY, salary INT);
      INSERT INTO q41.employee VALUES (1,100),(2,200),(3,300);
    `,
  },
  {
    orderNum: 42,
    title: "Department Highest Salary",
    difficulty: "hard",
    topic: "Advanced Select and Joins",
    description: `Table: Employee

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| id           | int     |
| name         | varchar |
| salary       | int     |
| departmentId | int     |
+--------------+---------+

Table: Department

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| name        | varchar |
+-------------+---------+

Write a solution to find employees who have the highest salary in each department.

Return the result table in any order.`,
    hint: "Join Employee with Department, and filter where employee salary equals the max salary for that department.",
    tablesJson: [
      {
        tableName: "Employee",
        columns: [{ name: "id", type: "int" }, { name: "name", type: "varchar" }, { name: "salary", type: "int" }, { name: "departmentId", type: "int" }],
        rows: [["1","Joe","70000","1"],["2","Jim","90000","1"],["3","Henry","80000","2"],["4","Sam","60000","2"],["5","Max","90000","1"]],
      },
      {
        tableName: "Department",
        columns: [{ name: "id", type: "int" }, { name: "name", type: "varchar" }],
        rows: [["1","IT"],["2","Sales"]],
      },
    ],
    expectedSql: `SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM employee e JOIN department d ON e.departmentid = d.id WHERE e.salary = (SELECT MAX(salary) FROM employee WHERE departmentid = e.departmentid)`,
    schemaName: "q42",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q42;
      DROP TABLE IF EXISTS q42.employee;
      DROP TABLE IF EXISTS q42.department;
      CREATE TABLE q42.department (id INT PRIMARY KEY, name VARCHAR(30));
      CREATE TABLE q42.employee (id INT PRIMARY KEY, name VARCHAR(30), salary INT, departmentid INT REFERENCES q42.department(id));
      INSERT INTO q42.department VALUES (1,'IT'),(2,'Sales');
      INSERT INTO q42.employee VALUES (1,'Joe',70000,1),(2,'Jim',90000,1),(3,'Henry',80000,2),(4,'Sam',60000,2),(5,'Max',90000,1);
    `,
  },
  {
    orderNum: 43,
    title: "Fix Names in a Table",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Users

+----------------+---------+
| Column Name    | Type    |
+----------------+---------+
| user_id        | int     |
| name           | varchar |
+----------------+---------+

user_id is the primary key for this table.

Write a solution to fix the names so that only the first character is uppercase and the rest are lowercase.

Return the result table ordered by user_id.`,
    hint: "Use UPPER() on the first character and LOWER() on the rest, then CONCAT them.",
    tablesJson: [
      {
        tableName: "Users",
        columns: [{ name: "user_id", type: "int" }, { name: "name", type: "varchar" }],
        rows: [["1","aLice"],["2","bOB"]],
      },
    ],
    expectedSql: `SELECT user_id, UPPER(SUBSTRING(name, 1, 1)) || LOWER(SUBSTRING(name, 2)) AS name FROM users ORDER BY user_id`,
    schemaName: "q43",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q43;
      DROP TABLE IF EXISTS q43.users;
      CREATE TABLE q43.users (user_id INT PRIMARY KEY, name VARCHAR(30));
      INSERT INTO q43.users VALUES (1,'aLice'),(2,'bOB');
    `,
  },
  {
    orderNum: 44,
    title: "Patients With a Condition",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Patients

+--------------+---------+
| Column Name  | Type    |
+--------------+---------+
| patient_id   | int     |
| patient_name | varchar |
| conditions   | varchar |
+--------------+---------+

patient_id is the primary key.
conditions contains 0 or more codes separated by spaces.

Write a solution to find the patient_id, patient_name, and conditions of the patients who have Type I Diabetes. Type I Diabetes always starts with DIAB1 prefix.

Return the result table in any order.`,
    hint: "Use LIKE 'DIAB1%' to match at the start or ' DIAB1%' to match in the middle of the conditions string.",
    tablesJson: [
      {
        tableName: "Patients",
        columns: [{ name: "patient_id", type: "int" }, { name: "patient_name", type: "varchar" }, { name: "conditions", type: "varchar" }],
        rows: [["1","Daniel","YFEV COUGH"],["2","Alice",""],["3","Bob","DIAB100 MYOP"],["4","George","ACNE DIAB100"],["5","Alain","DIAB201"]],
      },
    ],
    expectedSql: `SELECT patient_id, patient_name, conditions FROM patients WHERE conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%'`,
    schemaName: "q44",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q44;
      DROP TABLE IF EXISTS q44.patients;
      CREATE TABLE q44.patients (patient_id INT PRIMARY KEY, patient_name VARCHAR(30), conditions VARCHAR(100));
      INSERT INTO q44.patients VALUES (1,'Daniel','YFEV COUGH'),(2,'Alice',''),(3,'Bob','DIAB100 MYOP'),(4,'George','ACNE DIAB100'),(5,'Alain','DIAB201');
    `,
  },
  {
    orderNum: 45,
    title: "Delete Duplicate Emails",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Person

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| id          | int     |
| email       | varchar |
+-------------+---------+

id is the primary key for this table.

Write a solution to delete all duplicate emails, keeping only one unique email with the smallest id. Note that you are supposed to write a DELETE statement and not a SELECT one.

After running your script, the answer shown is the Person table.`,
    hint: "Delete rows where the same email exists with a smaller id: DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email).",
    tablesJson: [
      {
        tableName: "Person",
        columns: [{ name: "id", type: "int" }, { name: "email", type: "varchar" }],
        rows: [["1","john@example.com"],["2","bob@example.com"],["3","john@example.com"]],
      },
    ],
    expectedSql: `SELECT id, email FROM person WHERE id IN (SELECT MIN(id) FROM person GROUP BY email) ORDER BY id`,
    schemaName: "q45",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q45;
      DROP TABLE IF EXISTS q45.person;
      CREATE TABLE q45.person (id INT PRIMARY KEY, email VARCHAR(60));
      INSERT INTO q45.person VALUES (1,'john@example.com'),(2,'bob@example.com'),(3,'john@example.com');
    `,
  },
  {
    orderNum: 46,
    title: "Find Users With Valid E-Mails",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Users

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| user_id     | int     |
| name        | varchar |
| mail        | varchar |
+-------------+---------+

user_id is the primary key.

Write a solution to find the users who have valid emails. A valid email has a prefix name and a domain where:
- The prefix name is a string that may contain letters (upper or lower case), digits, underscore '_', period '.', and/or dash '-'. The prefix name must start with a letter.
- The domain is '@leetcode.com'.

Return the result table in any order.`,
    hint: "Use ~ (regex match) in PostgreSQL: mail ~ '^[a-zA-Z][a-zA-Z0-9._-]*@leetcode\\.com$'",
    tablesJson: [
      {
        tableName: "Users",
        columns: [{ name: "user_id", type: "int" }, { name: "name", type: "varchar" }, { name: "mail", type: "varchar" }],
        rows: [["1","Winston","winston@leetcode.com"],["2","Jonathan","jonathanisgreat"],["3","Annabelle","bella-@leetcode.com"],["4","Sally","sally.come@leetcode.com"],["5","Marwan","quarz#2020@leetcode.com"],["6","David","david69@leetcode.com"],["7","Shapiro",".shapo@leetcode.com"]],
      },
    ],
    expectedSql: `SELECT user_id, name, mail FROM users WHERE mail ~ '^[a-zA-Z][a-zA-Z0-9._-]*@leetcode\\.com$'`,
    schemaName: "q46",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q46;
      DROP TABLE IF EXISTS q46.users;
      CREATE TABLE q46.users (user_id INT PRIMARY KEY, name VARCHAR(30), mail VARCHAR(50));
      INSERT INTO q46.users VALUES
        (1,'Winston','winston@leetcode.com'),(2,'Jonathan','jonathanisgreat'),(3,'Annabelle','bella-@leetcode.com'),
        (4,'Sally','sally.come@leetcode.com'),(5,'Marwan','quarz#2020@leetcode.com'),(6,'David','david69@leetcode.com'),(7,'Shapiro','.shapo@leetcode.com');
    `,
  },
  {
    orderNum: 47,
    title: "Group Sold Products By The Date",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Activities

+-------------+---------+
| Column Name | Type    |
+-------------+---------+
| sell_date   | date    |
| product     | varchar |
+-------------+---------+

There is no primary key for this table. It may contain duplicates.

Write a solution to find for each date the number of different products sold and their names. The sold products names for each date should be sorted lexicographically.

Return the result table ordered by sell_date.`,
    hint: "Use STRING_AGG(DISTINCT product, ',' ORDER BY product) and COUNT(DISTINCT product) grouped by sell_date.",
    tablesJson: [
      {
        tableName: "Activities",
        columns: [{ name: "sell_date", type: "date" }, { name: "product", type: "varchar" }],
        rows: [["2020-05-30","Headphone"],["2020-06-01","Pencil"],["2020-06-02","Mask"],["2020-05-30","Basketball"],["2020-06-01","Bible"],["2020-06-02","Mask"],["2020-05-30","T-Shirt"]],
      },
    ],
    expectedSql: `SELECT sell_date, COUNT(DISTINCT product) AS num_sold, STRING_AGG(DISTINCT product, ',' ORDER BY product) AS products FROM activities GROUP BY sell_date ORDER BY sell_date`,
    schemaName: "q47",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q47;
      DROP TABLE IF EXISTS q47.activities;
      CREATE TABLE q47.activities (sell_date DATE, product VARCHAR(50));
      INSERT INTO q47.activities VALUES ('2020-05-30','Headphone'),('2020-06-01','Pencil'),('2020-06-02','Mask'),('2020-05-30','Basketball'),('2020-06-01','Bible'),('2020-06-02','Mask'),('2020-05-30','T-Shirt');
    `,
  },
  {
    orderNum: 48,
    title: "List the Products Ordered in a Period",
    difficulty: "hard",
    topic: "String Functions",
    description: `Table: Products

+------------------+---------+
| Column Name      | Type    |
+------------------+---------+
| product_id       | int     |
| product_name     | varchar |
| product_category | varchar |
+------------------+---------+

Table: Orders

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| product_id    | int     |
| order_date    | date    |
| unit          | int     |
+---------------+---------+

Write a solution to get the names of products that have at least 100 units ordered in February 2020 and their amount.

Return result table in any order.`,
    hint: "Filter orders to February 2020, group by product_id summing units, filter HAVING SUM >= 100, then join to get product names.",
    tablesJson: [
      {
        tableName: "Products",
        columns: [{ name: "product_id", type: "int" }, { name: "product_name", type: "varchar" }, { name: "product_category", type: "varchar" }],
        rows: [["1","Leetcode Solutions","Book"],["2","Jewels of Stringology","Book"],["3","HP","Laptop"],["4","Lenovo","Laptop"],["5","Leetcode Kit","T-shirt"]],
      },
      {
        tableName: "Orders",
        columns: [{ name: "product_id", type: "int" }, { name: "order_date", type: "date" }, { name: "unit", type: "int" }],
        rows: [["1","2020-02-05","60"],["1","2020-02-10","70"],["2","2020-01-18","30"],["2","2020-02-11","80"],["3","2020-02-17","2"],["3","2020-02-24","3"],["4","2020-03-01","20"],["4","2020-03-04","30"],["4","2020-03-04","60"],["5","2020-02-25","50"],["5","2020-02-27","50"],["5","2020-03-01","50"]],
      },
    ],
    expectedSql: `SELECT p.product_name, SUM(o.unit) AS unit FROM orders o JOIN products p ON o.product_id = p.product_id WHERE TO_CHAR(o.order_date, 'YYYY-MM') = '2020-02' GROUP BY p.product_name HAVING SUM(o.unit) >= 100`,
    schemaName: "q48",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q48;
      DROP TABLE IF EXISTS q48.orders;
      DROP TABLE IF EXISTS q48.products;
      CREATE TABLE q48.products (product_id INT PRIMARY KEY, product_name VARCHAR(40), product_category VARCHAR(20));
      CREATE TABLE q48.orders (product_id INT REFERENCES q48.products(product_id), order_date DATE, unit INT);
      INSERT INTO q48.products VALUES (1,'Leetcode Solutions','Book'),(2,'Jewels of Stringology','Book'),(3,'HP','Laptop'),(4,'Lenovo','Laptop'),(5,'Leetcode Kit','T-shirt');
      INSERT INTO q48.orders VALUES (1,'2020-02-05',60),(1,'2020-02-10',70),(2,'2020-01-18',30),(2,'2020-02-11',80),(3,'2020-02-17',2),(3,'2020-02-24',3),(4,'2020-03-01',20),(4,'2020-03-04',30),(4,'2020-03-04',60),(5,'2020-02-25',50),(5,'2020-02-27',50),(5,'2020-03-01',50);
    `,
  },
  {
    orderNum: 49,
    title: "Human Traffic of Stadium",
    difficulty: "hard",
    topic: "Advanced Select and Joins",
    description: `Table: Stadium

+---------------+---------+
| Column Name   | Type    |
+---------------+---------+
| id            | int     |
| visit_date    | date    |
| people        | int     |
+---------------+---------+

visit_date is the column with unique values for this table.
Each row contains the visit date and visit id to the stadium with the number of people during the visit.

Write a solution to display the records with three or more rows with consecutive id's, and the number of people is greater than or equal to 100 for each.

Return the result table ordered by visit_date in ascending order.`,
    hint: "Use LAG/LEAD window functions or self-joins to identify three consecutive rows with people >= 100.",
    tablesJson: [
      {
        tableName: "Stadium",
        columns: [{ name: "id", type: "int" }, { name: "visit_date", type: "date" }, { name: "people", type: "int" }],
        rows: [["1","2017-01-01","10"],["2","2017-01-02","109"],["3","2017-01-03","150"],["4","2017-01-04","99"],["5","2017-01-05","145"],["6","2017-01-06","1455"],["7","2017-01-07","199"],["8","2017-01-08","188"]],
      },
    ],
    expectedSql: `SELECT DISTINCT s.id, s.visit_date, s.people FROM stadium s JOIN stadium s2 ON s2.people >= 100 AND s2.id BETWEEN s.id - 2 AND s.id + 2 JOIN stadium s3 ON s3.people >= 100 AND s3.id BETWEEN s.id - 2 AND s.id + 2 WHERE s.people >= 100 AND ABS(s.id - s2.id) + ABS(s.id - s3.id) + ABS(s2.id - s3.id) = 3 ORDER BY s.visit_date`,
    schemaName: "q49",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q49;
      DROP TABLE IF EXISTS q49.stadium;
      CREATE TABLE q49.stadium (id INT PRIMARY KEY, visit_date DATE, people INT);
      INSERT INTO q49.stadium VALUES (1,'2017-01-01',10),(2,'2017-01-02',109),(3,'2017-01-03',150),(4,'2017-01-04',99),(5,'2017-01-05',145),(6,'2017-01-06',1455),(7,'2017-01-07',199),(8,'2017-01-08',188);
    `,
  },
  {
    orderNum: 50,
    title: "Count the Number of Experiments",
    difficulty: "hard",
    topic: "Advanced Select and Joins",
    description: `Table: Experiments

+-----------------+------+
| Column Name     | Type |
+-----------------+------+
| experiment_id   | int  |
| platform        | enum |
| experiment_name | enum |
+-----------------+------+

experiment_id is the primary key.
platform is one of ('Android', 'IOS', 'Web').
experiment_name is one of ('Reading', 'Sports', 'Programming').

Write a solution to report the number of experiments done on each of the three platforms for each of the three given experiments.

Return the result table in any order. Notice that all the pairs of (platform, experiment_name) should be included in the output including the pairs with zero experiments.`,
    hint: "Create a cross join of all platform and experiment_name combinations, then LEFT JOIN with the actual experiments to count.",
    tablesJson: [
      {
        tableName: "Experiments",
        columns: [{ name: "experiment_id", type: "int" }, { name: "platform", type: "enum" }, { name: "experiment_name", type: "enum" }],
        rows: [["4","IOS","Programming"],["13","IOS","Sports"],["14","Android","Reading"],["8","Web","Reading"],["12","Web","Reading"],["18","Web","Programming"]],
      },
    ],
    expectedSql: `SELECT p.platform, e.experiment_name, COUNT(ex.experiment_id) AS num_experiments FROM (VALUES ('Android'),('IOS'),('Web')) p(platform) CROSS JOIN (VALUES ('Reading'),('Sports'),('Programming')) e(experiment_name) LEFT JOIN experiments ex ON ex.platform = p.platform AND ex.experiment_name = e.experiment_name GROUP BY p.platform, e.experiment_name`,
    schemaName: "q50",
    setupSql: `
      CREATE SCHEMA IF NOT EXISTS q50;
      DROP TABLE IF EXISTS q50.experiments;
      CREATE TABLE q50.experiments (experiment_id INT PRIMARY KEY, platform VARCHAR(10), experiment_name VARCHAR(20));
      INSERT INTO q50.experiments VALUES (4,'IOS','Programming'),(13,'IOS','Sports'),(14,'Android','Reading'),(8,'Web','Reading'),(12,'Web','Reading'),(18,'Web','Programming');
    `,
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    // Clear existing data
    await client.query("TRUNCATE user_progress CASCADE");
    await client.query("TRUNCATE questions CASCADE");
    await client.query("ALTER SEQUENCE questions_id_seq RESTART WITH 1");

    console.log("Seeding questions...");
    for (const q of questions) {
      // First, run the setup SQL to create the sandbox schema
      try {
        await client.query(q.setupSql);
        console.log(`  Created schema for: ${q.title}`);
      } catch (err) {
        console.error(`  ERROR creating schema for ${q.title}:`, err);
      }

      // Insert question into questions table
      await client.query(
        `INSERT INTO questions (order_num, title, difficulty, topic, description, hint, tables_json, expected_sql, setup_sql, schema_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10)`,
        [
          q.orderNum,
          q.title,
          q.difficulty,
          q.topic,
          q.description,
          q.hint,
          JSON.stringify(q.tablesJson),
          q.expectedSql,
          q.setupSql,
          q.schemaName,
        ]
      );
      console.log(`  Inserted question ${q.orderNum}: ${q.title}`);
    }

    console.log(`\nDone! Seeded ${questions.length} questions.`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
