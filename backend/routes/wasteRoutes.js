const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const wasteController = require("../controllers/wasteController");


router.post(
  "/create",
  verifyToken,
  authorizeRoles("cafeteria"),
  wasteController.createWaste
);

module.exports = router;


router.get(
  "/available",
  verifyToken,
  authorizeRoles("vendor", "ngo", "biogas", "admin"),
  wasteController.getAvailableWaste
);


router.patch(
  "/claim/:id",
  verifyToken,
  authorizeRoles("vendor"),
  wasteController.claimWaste
);