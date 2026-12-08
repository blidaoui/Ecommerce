const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Article = require("../models/article");
const Categorie = require("../models/categorie");
const Scategorie = require("../models/scategorie");

test("article schema requires its catalog fields and a subcategory", async () => {
  const article = new Article();
  const error = await article.validate().catch((validationError) => validationError);

  assert.ok(error);
  for (const field of ["reference", "designation", "prix", "marque", "scategorieID"]) {
    assert.ok(error.errors[field], `expected ${field} to be required`);
  }
});

test("catalog documents serialize stable string ids", () => {
  const id = new mongoose.Types.ObjectId();
  const category = JSON.parse(JSON.stringify(new Categorie({ _id: id, nomcategorie: "Accessories" })));
  const subcategory = JSON.parse(JSON.stringify(new Scategorie({
    nomscategorie: "Bags",
    categorieID: id,
  })));
  const article = JSON.parse(JSON.stringify(new Article({
    designation: "Travel bag",
    marque: "Example",
    reference: "BAG-1",
    prix: 25,
    qtestock: 2,
    scategorieID: id,
  })));

  assert.equal(category.id, id.toString());
  assert.equal(subcategory.categorieID, id.toString());
  assert.equal(article.scategorieID, id.toString());
  assert.equal(article.__v, undefined);
});
