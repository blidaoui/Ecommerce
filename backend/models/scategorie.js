const mongoose = require("mongoose");

const scategorieSchema = new mongoose.Schema(
  {
    nomscategorie: { type: String, required: true, trim: true },
    imagescategorie: { type: String, default: "" },
    categorieID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Categorie",
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    toJSON: {
      virtuals: true,
      transform: (_, result) => {
        result.id = result._id.toString();
        delete result.__v;
        return result;
      },
    },
  },
);

module.exports = mongoose.models.Scategorie || mongoose.model("Scategorie", scategorieSchema);
    