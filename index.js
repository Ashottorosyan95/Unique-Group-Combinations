require('dotenv').config();
const express = require('express');
const generateCombinations = require('./helpers');
const connection = require('./entity');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.post('/generate', (req, res) => {
    const { items, length } = req.body;

    if (!Array.isArray(items) || !Number.isInteger(length) || length <= 0) {
        return res.status(400).json({ message: "ITEM must be array and LENGTSH must be integer." });
    }

    const query = `
        SELECT * FROM body_items 
        WHERE JSON_CONTAINS(data, ?) 
        AND length = ?
    `;
    const data = [JSON.stringify(items), length];

    connection.query(query, data, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: `DB error: ${err.message}` });
        }
        
        if (result.length > 0) {
            const combinationId = result[0].combination_id;
            return connection.query(
                'SELECT * FROM combination_items WHERE combination_id = ?',
                [combinationId],
                (err, results) => {
                    if (err) {
                        console.error(err);
                        return;
                    }
                    const resData = results.map(row => JSON.parse(row.item_name));
                    console.log(resData, "333333");
                    return res.status(200).json({
                        id: combinationId,
                        combination: resData
                    });
                }
            );
        }

        const combinations = generateCombinations(items, length);
        console.log(combinations, "combinations");

        connection.query('INSERT INTO combinations () VALUES ()', (err, result) => {
            if (err) {
            console.error(err);
            return res.status(500).json({ message: `DB error: ${err.message}` });
            }

            const combinationId = result.insertId;

            connection.query(
                'INSERT INTO body_items (data, length, combination_id) VALUES (?, ?, ?)',
                [JSON.stringify(items), length, combinationId],
                (err) => {
                    if (err) console.error(err);
                }
            );

            const promises = [];

            combinations.forEach((item) => {
                promises.push(new Promise((resolve, reject) => {
                    connection.query(
                        'INSERT INTO combination_items (combination_id, item_name) VALUES (?, ?)',
                        [combinationId, JSON.stringify(item)],
                        (err) => {
                            if (err) return reject(err);
                            resolve();
                        }
                    );
                }));
            });

            Promise.all(promises)
            .then(() => {
                res.status(200).json({
                    id: combinationId,
                    combination: combinations
                });
            })
            .catch(err => {
                console.error(err);
                res.status(500).json({ message: 'DB error.' });
            });

        });
    });
});


app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}`);
})

