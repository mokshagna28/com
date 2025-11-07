import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || process.env.NEXT_PUBLIC_MONGO_URI || "mongodb://localhost:27017/gocart";

if (!global._mongoClientPromise) {
  mongoose.set('strictQuery', false);
  global._mongoClientPromise = mongoose.connect(MONGO_URI);
}
const dbPromise = global._mongoClientPromise;

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });

let User;
try {
  User = mongoose.models.User || mongoose.model("User", UserSchema);
} catch (e) {
  User = mongoose.model("User", UserSchema);
}

export default async function handler(req, res) {
  await dbPromise;
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  const { name, email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Missing fields" });

  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "User exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    return res.status(201).json({ user: { _id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}
