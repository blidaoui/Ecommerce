const express = require("express");
const Categorie = require("../models/categorie");
const { asyncHandler, isValidId, pick } = require("./helpers");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
const fields = ["nomcategorie", "imagecategorie"];

router.post("/", protect, adminOnly, asyncHandler(async (req, res) => {
  const categorie = await Categorie.create(pick(req.body, fields));
  res.status(201).json(categorie);
}));

router.get("/", asyncHandler(async (req, res) => {
  res.json(await Categorie.find().sort({ nomcategorie: 1 }));
}));

router.get("/:id", asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category id" });
  }
  const categorie = await Categorie.findById(req.params.id);
  if (!categorie) return res.status(404).json({ message: "Category not found" });
  res.json(categorie);
}));

router.put("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category id" });
  }
  const categorie = await Categorie.findByIdAndUpdate(
    req.params.id,
    pick(req.body, fields),
    { new: true, runValidators: true },
  );
  if (!categorie) return res.status(404).json({ message: "Category not found" });
  res.json(categorie);
}));

router.delete("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category id" });
  }
  const categorie = await Categorie.findByIdAndDelete(req.params.id);
  if (!categorie) return res.status(404).json({ message: "Category not found" });
  res.status(204).send();
}));

module.exports = router;
