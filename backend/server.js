
require("dotenv").config();


const express = require("express");
const cors = require("cors");


const db = require("./config/db");


const app = express();


app.use(cors());
app.use(express.json());


const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);




app.get("/", (req, res) => {
  res.send("Food Waste Platform API Running");
});


const PORT = process.env.PORT || 5000;



const verifyToken = require("./middleware/authMiddleware");
app.get("/api/protected", verifyToken, (req, res) => {
  res.json({
    message: "You accessed a protected route!",
    user: req.user
  });
}); 


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


const wasteRoutes = require("./routes/wasteRoutes");
app.use("/api/waste", wasteRoutes);