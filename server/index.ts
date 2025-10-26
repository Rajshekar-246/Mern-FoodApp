import dotenv from "dotenv";
import express from "express";
import connectDB from "./db/connectDB";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import userRoute from "./routes/user.route";
import restaurantRoute from "./routes/restaurant.route";
import menuRoute from "./routes/menu.route";
import orderRoute from "./routes/order.route";
import path from "path";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const DIRNAME = path.resolve();

// ====== MIDDLEWARE ======
app.use(bodyParser.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.json());
app.use(cookieParser());

// ✅ Dynamically set CORS origin for local or production
const corsOptions = {
  origin:
    process.env.NODE_ENV === "production"
      ? "https://food-app-yt.onrender.com"
      : "http://localhost:5173", // frontend dev port
  credentials: true,
};

app.use(cors(corsOptions));

// ====== API ROUTES ======
app.use("/api/v1/user", userRoute);
app.use("/api/v1/restaurant", restaurantRoute);
app.use("/api/v1/menu", menuRoute);
app.use("/api/v1/order", orderRoute);

// ====== STATIC FILES (only for production build) ======
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(DIRNAME, "/client/dist")));
  app.get("*", (_, res) => {
    res.sendFile(path.resolve(DIRNAME, "client", "dist", "index.html"));
  });
}

// ====== START SERVER ======
app.listen(PORT, async () => {
  await connectDB();
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
