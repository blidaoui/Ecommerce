const mongoose = require("mongoose");

const categorieSchema = new mongoose.Schema(
  {
    nomcategorie: { type: String, required: true, unique: true, trim: true },
    imagecategorie: { type: String, default: "" },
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

module.exports = mongoose.models.Categorie || mongoose.model("Categorie", categorieSchema);
