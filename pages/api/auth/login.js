import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Connect to MongoDB (singleton)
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

  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });

  try {
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ sub: user._id, email: user.email }, process.env.JWT_SECRET || "change_this_secret", { expiresIn: "7d" });

    return res.json({ token, user: { _id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}
