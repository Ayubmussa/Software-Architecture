const mongoose = require('mongoose');

// One document per named sequence; $inc on it is atomic, so two sign-ups never get the same number.
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });

async function nextSeq(name) {
  const Counter = mongoose.model('Counter');
  if (!(await Counter.exists({ _id: name }))) {
    // First use on an existing database: carry on from the highest number already handed out.
    const last = await mongoose.model('User').findOne({ [name]: { $ne: null } }).sort({ [name]: -1 }).select(name).lean();
    try {
      await Counter.updateOne({ _id: name }, { $setOnInsert: { seq: last?.[name] ?? 0 } }, { upsert: true });
    } catch (err) {
      if (err.code !== 11000) throw err; // another request created it first
    }
  }
  const doc = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

const Counter = mongoose.model('Counter', counterSchema);
Counter.nextSeq = nextSeq;
module.exports = Counter;
