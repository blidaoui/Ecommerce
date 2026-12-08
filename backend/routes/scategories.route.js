const express = require("express");
const Scategorie = require("../models/scategorie");
const { asyncHandler, isValidId, pick } = require("./helpers");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
const fields = ["nomscategorie", "imagescategorie", "categorieID"];

router.post("/", protect, adminOnly, asyncHandler(async (req, res) => {
  const scategorie = await Scategorie.create(pick(req.body, fields));
  res.status(201).json(scategorie);
}));

router.get("/", asyncHandler(async (req, res) => {
  const scategories = await Scategorie.find()
    .sort({ nomscategorie: 1 })
    .populate("categorieID", "nomcategorie");
  res.json(scategories);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid subcategory id" });
  }
  const scategorie = await Scategorie.findById(req.params.id)
    .populate("categorieID", "nomcategorie");
  if (!scategorie) return res.status(404).json({ message: "Subcategory not found" });
  res.json(scategorie);
}));

router.put("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid subcategory id" });
  }
  const scategorie = await Scategorie.findByIdAndUpdate(
    req.params.id,
    pick(req.body, fields),
    { new: true, runValidators: true },
  );
  if (!scategorie) return res.status(404).json({ message: "Subcategory not found" });
  res.json(scategorie);
}));

router.delete("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid subcategory id" });
  }
  const scategorie = await Scategorie.findByIdAndDelete(req.params.id);
  if (!scategorie) return res.status(404).json({ message: "Subcategory not found" });
  res.status(204).send();
}));

module.exports = router;
