import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

counterSchema.statics.nextSequence = async function (
  counterId,
  session = null,
) {
  const doc = await this.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true, session },
  );
  return doc.seq;
};

const Counter = mongoose.model("Counter", counterSchema);
export default Counter;
