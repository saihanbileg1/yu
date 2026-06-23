import bcrypt from "bcryptjs";
import {prisma} from "../../../lib/prisma.js";
import {createToken} from "../token.js";

export async function register(req, res) {
  try {
    const {email, password, name} = req.body;

    if (!email || !password) {
      return res.status(400).json({message: "Email and password are required"});
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({message: "Invalid email format"});
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({message: "Password must be at least 6 characters"});
    }

    const existingUser = await prisma.user.findUnique({
      where: {email},
    });

    if (existingUser) {
      return res.status(409).json({message: "Email already exists"});
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
      },
    });

    const {password: _, ...userWithoutPassword} = user;

    res.status(201).json({
      message: "User registered successfully",
      user: userWithoutPassword,
      token: createToken(user),
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({message: "Email already exists"});
    }

    console.error("Register error:", error);
    res.status(500).json({message: "Internal server error"});
  }
}

export async function login(req, res) {
  try {
    const {email, password} = req.body;

    if (!email || !password) {
      return res.status(400).json({message: "Email and password are required"});
    }

    const user = await prisma.user.findUnique({
      where: {email},
    });

    if (!user) {
      return res.status(401).json({message: "Invalid email or password"});
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({message: "Invalid email or password"});
    }

    const {password: _, ...userWithoutPassword} = user;

    res.json({
      message: "Login successful",
      user: userWithoutPassword,
      token: createToken(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({message: "Internal server error"});
  }
}
