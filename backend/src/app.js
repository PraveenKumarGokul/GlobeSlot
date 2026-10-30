const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const routes = require("./routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api", routes);
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found." } });
});
app.use(errorMiddleware);

module.exports = app;
