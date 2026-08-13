import mongoose from "mongoose";

const memorySchema = new mongoose.Schema(
  {
    image: { type: String, required: true }, // Cloudinary secure URL
    caption: { type: String, default: "our memory together" },
  },
  { timestamps: true } // gives us createdAt / updatedAt automatically
);

// make the JSON sent to the frontend look like { id, image, caption, ... }
// instead of Mongo's { _id, image, caption, ... } — so the React code
// (which reads m.id) doesn't need to change at all
memorySchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
  },
});

export default mongoose.model("Memory", memorySchema);