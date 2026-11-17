const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const routes = require("./routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.disable("x-powered-by");
// Google sign-in uses a popup; allow the opener relationship Firebase checks
// while keeping the rest of Helmet's security headers enabled.
app.use(helmet({
  crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
}));
app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use("/api", routes);
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found." } });
});
app.use(errorMiddleware);

module.exports = app;
