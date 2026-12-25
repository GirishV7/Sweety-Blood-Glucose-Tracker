
const express = require("express");

const {
  create,
  getAll,
  update,
  remove
} = require("../controllers/readingController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all reading endpoints
router.use(authenticate);

router.post("/", create);

router.get("/", getAll);

router.put("/:id", update);

router.delete("/:id", remove);

module.exports = router;
