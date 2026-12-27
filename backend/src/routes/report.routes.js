const router = require("express").Router();
const { getDailyReport } = require("../controllers/report.controller");
const { protect, allowRoles } = require("../middleware/auth.middleware");

router.get("/daily", protect, allowRoles("admin"), getDailyReport);

module.exports = router;