require('dotenv').config();
const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
});

const createTables = () => {
  const createCombinations = `
    CREATE TABLE IF NOT EXISTS combinations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createBodyItems = `
    CREATE TABLE IF NOT EXISTS body_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      data JSON NOT NULL,
      combination_id INT NOT NULL,
      length INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (combination_id) REFERENCES combinations(id) ON DELETE CASCADE
    );
  `;

  const createCombinationItems = `
    CREATE TABLE IF NOT EXISTS combination_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      combination_id INT NOT NULL,
      item_name VARCHAR(50) NOT NULL,
      FOREIGN KEY (combination_id) REFERENCES combinations(id) ON DELETE CASCADE
    );
  `;

  connection.query(createCombinations, (err) => {
    if (err) return console.error("Error creating combinations:", err.message);
    console.log("Combinations table created");

    connection.query(createBodyItems, (err) => {
      if (err) return console.error("Error creating body_items:", err.message);
      console.log("Body items table created");

      connection.query(createCombinationItems, (err) => {
        if (err) return console.error("Error creating combination_items:", err.message);
        console.log("Combination items table created");
      });
    });
  });
};

connection.connect((err) => {
  if (err) throw err;
  console.log('Connected to MySQL DB');
  createTables();
});

module.exports = connection;