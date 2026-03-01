const db = require("../config/db");


exports.createWaste = (req, res) => {
  const { title, description, quantity, category } = req.body;

  const cafeteriaId = req.user.id; // Comes from JWT

  if (!title || !category) {
    return res.status(400).json({ message: "Title and category are required" });
  }

  const query = `
    INSERT INTO waste_listings (cafeteria_id, title, description, quantity, category)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [cafeteriaId, title, description, quantity, category],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "Waste listing created successfully"
      });
    }
  );
};// Get all available waste
exports.getAvailableWaste = (req, res) => {

  const query = `
    SELECT waste_listings.*, users.name AS cafeteria_name
    FROM waste_listings
    JOIN users ON waste_listings.cafeteria_id = users.id
    WHERE status = 'available'
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(results);
  });
};


// Vendor claims waste
exports.claimWaste = (req, res) => {

  const wasteId = req.params.id;
  const vendorId = req.user.id;

  const checkQuery = `
    SELECT status FROM waste_listings WHERE id = ?
  `;

  db.query(checkQuery, [wasteId], (err, results) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Waste not found" });
    }

    if (results[0].status !== "available") {
      return res.status(400).json({ message: "Waste already claimed" });
    }

    const updateQuery = `
      UPDATE waste_listings
      SET status = 'claimed', vendor_id = ?
      WHERE id = ?
    `;

    db.query(updateQuery, [vendorId, wasteId], (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(200).json({
        message: "Waste claimed successfully"
      });
    });

  });
};