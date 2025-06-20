import { Router } from "express";
import { check, validationResult } from "express-validator";
import passport from "passport";

import { generateRandom, USER_CONFIG, createUser } from "../models/user.mjs";

// Auth Routes
const router = Router();

// Middleware for authentication
export const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ error: "Not authorized" });
};

export const assignDemoUser = (req, res, next) => {
  try {
    // assign demo user if not assigned
    if (!req.session.demoUserId)
      req.session.demoUserId = generateRandom().toString("hex");

    req.user = { id: req.session.demoUserId };
    return next();
  } catch (err) {
    console.debug("Error in assignDemoUser middleware:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const isLoggedInOrDemo = (req, res, next) => {
  if (req.isAuthenticated())
    // If no error, user is authenticated, proceed
    return next();

  // Not authenticated, try assignDemoUser
  assignDemoUser(req, res, next);
};

// POST /api/auth/login
router.post("/login", passport.authenticate("local"), (req, res) => {
  return res.status(201).json({
    message: "Logged in successfully",
    user: {
      id: req.user.id,
      email: req.user.email,
      username: req.user.username,
    },
  });
});

// GET /api/auth/user
router.get("/user", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ message: "User is authenticated", user: req.user });
  } else res.status(401).json({ error: "Not authenticated" });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  req.logout(() => {
    res.json({ message: "Logged out successfully" });
  });
});

// POST /api/auth/signup
router.post(
  "/signup",
  [
    check("username")
      .exists()
      .isLength({ min: USER_CONFIG.min_username })
      .withMessage("Username must be at least 3 characters long"),
    check("email")
      .exists()
      .isEmail()
      .withMessage("Email must be in a valid format"),
    check("password")
      .exists()
      .isLength({ min: USER_CONFIG.min_password })
      .withMessage("Password must be at least 5 characters long"),
  ],
  async (req, res) => {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      // Try to insert user directly (handle unique constraint errors)
      const id = await createUser(req.body);
      return res.status(201).json({
        message: "User registered successfully",
        user: { id, email: req.body.email, username: req.body.username },
      });
    } catch (err) {
      // SQLite UNIQUE constraint error code is 'SQLITE_CONSTRAINT'
      if (err.code === "SQLITE_CONSTRAINT")
        return res.status(409).json({ error: "Conflict Error" });

      console.debug("Error during the signup", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
