const express = require("express");
const Article = require("../models/article");
const { asyncHandler, isValidId, pick } = require("./helpers");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
const articleFields = ["designation", "marque", "reference", "qtestock", "prix", "imageart", "scategorieID"];

router.post("/", protect, adminOnly, asyncHandler(async (req, res) => {
  const article = await Article.create(pick(req.body, articleFields));
  res.status(201).json(article);
}));

router.get("/", asyncHandler(async (req, res) => {
  const articles = await Article.find()
    .sort({ created_at: -1 })
    .populate("scategorieID", "nomscategorie");
  res.json(articles);
}));

router.get("/art/pagination", asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 100);
  const [articles, total] = await Promise.all([
    Article.find()
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({
        path: "scategorieID",
        select: "nomscategorie categorieID",
        populate: { path: "categorieID", select: "nomcategorie" },
      }),
    Article.countDocuments(),
  ]);
  res.json({
    data: articles,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}));

router.get("/cat/:idCateg", asyncHandler(async (req, res) => {
  if (!isValidId(req.params.idCateg)) {
    return res.status(400).json({ message: "Invalid subcategory id" });
  }
  const articles = await Article.find({ scategorieID: req.params.idCateg })
    .populate("scategorieID");
  res.json(articles);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }
  const article = await Article.findById(req.params.id).populate("scategorieID");
  if (!article) return res.status(404).json({ message: "Article not found" });
  res.json(article);
}));

router.put("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }
  const article = await Article.findByIdAndUpdate(
    req.params.id,
    pick(req.body, articleFields),
    { new: true, runValidators: true },
  );
  if (!article) return res.status(404).json({ message: "Article not found" });
  res.json(article);
}));

router.delete("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid article id" });
  }
  const article = await Article.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ message: "Article not found" });
  res.status(204).send();
}));


// liste des marques sans doublons
// (doit être placée AVANT la route '/:articleId', sinon "marques" serait pris pour un id)
router.get('/marques', async (req, res) => {
try {
const marques = await Article.distinct("marque");
res.status(200).json(marques.sort());
} catch (error) {
res.status(404).json({ message: error.message });
}
});
// chercher un article par sa référence
router.get('/ref/:reference', async (req, res) => {
try {
const art = await Article.findOne({ reference: req.params.reference }).populate("scategorieID").exec();
if (!art) return res.status(404).json({ message: "Aucun article avec cette référence" });
res.status(200).json(art);
} catch (error) {
res.status(404).json({ message: error.message });
}
});
module.exports = router;
