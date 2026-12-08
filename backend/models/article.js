const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    designation: { type: String, required: true, trim: true },
    prix: { type: Number, required: true, min: 0 },
    marque: { type: String, required: true, trim: true },
    qtestock: { type: Number, required: true, min: 0, default: 0 },
    imageart: { type: String, default: "" },
    scategorieID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scategorie",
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

module.exports = mongoose.models.Article || mongoose.model("Article", articleSchema);