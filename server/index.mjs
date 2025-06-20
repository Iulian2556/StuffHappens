// imports
import express from "express";
import morgan from "morgan";
import cors from "cors";

import passport from "passport";
import LocalStrategy from "passport-local";
import session from "express-session";

import { CONFIG } from "./config.mjs";
import userRoutes from "./routes/userRoutes.mjs";
import gameRoutes from "./routes/gameRoutes.mjs";
import { getUser } from "./models/user.mjs";

// init express
const app = new express();

const api_url = CONFIG.API_URL;
const api_port = CONFIG.API_PORT;
const app_url = CONFIG.APP_URL;
const app_port = CONFIG.APP_PORT;

// middleware
app.use(express.json());
app.use(morgan("dev"));

const corsOptions = {
  origin: `${app_url}:${app_port}`,
  optionsSuccessState: 200,
  credentials: true,
};
app.use(cors(corsOptions));

passport.use(
  new LocalStrategy(async (username, password, cb) => {
    const user = await getUser(username, password);

    if (!user) return cb(null, false, "Incorrect credentials.");
    return cb(null, user);
  })
);

passport.serializeUser((user, cb) => {
  cb(null, user);
});

passport.deserializeUser((user, cb) => {
  return cb(null, user);
});

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.authenticate("session"));

app.use("/api/image", express.static("assets"));

// activate the server
app.listen(api_port, () => {
  console.log(`Server listening at ${api_url}:${api_port}`);
});

/* ROUTES */
app.use(CONFIG.ROUTES.API_AUTH, userRoutes);
app.use(CONFIG.ROUTES.API_GAME, gameRoutes);
