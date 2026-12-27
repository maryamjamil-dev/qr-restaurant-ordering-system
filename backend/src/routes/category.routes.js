const router = require("express").Router();
const c = require("../controllers/category.controller");
const { protect, allowRoles } = require("../middleware/auth.middleware");

router.get("/", c.getCategories);
router.post("/", protect, allowRoles("admin"), c.createCategory);
router.put("/:id", protect, allowRoles("admin"), c.updateCategory);
router.delete("/:id", protect, allowRoles("admin"), c.deleteCategory);

module.exports = router;