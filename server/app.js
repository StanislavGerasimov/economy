var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
const cors = require("cors");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");

var app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "jade");

app.use(logger("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// COCOMO API routes - ДОБАВЬТЕ ЭТО ПЕРЕД другими маршрутами
const COEFS = {
  Organic: { a: 2.4, b: 1.05, c: 2.5, d: 0.38 },
  "Semi-detached": { a: 3.0, b: 1.12, c: 2.5, d: 0.35 },
  Embedded: { a: 3.6, b: 1.2, c: 2.5, d: 0.32 },
};

function calcBasic(kloC, mode) {
  const KLOC = kloC;
  const coef = COEFS[mode];
  if (!coef) throw new Error("Unknown mode");

  const PM = coef.a * Math.pow(KLOC, coef.b);
  const TM = coef.c * Math.pow(PM, coef.d);
  const SS = PM / TM;
  const P = KLOC / PM;

  return {
    PM: Number(PM.toFixed(3)),
    TM: Number(TM.toFixed(3)),
    SS: Number(SS.toFixed(3)),
    P: Number(P.toFixed(6)),
  };
}

app.post("/api/cocomo/basic", (req, res) => {
  try {
    const { kloc, mode } = req.body;
    if (typeof kloc !== "number" || kloc <= 0)
      return res.status(400).json({ error: "kloc must be positive number" });
    const result = calcBasic(kloc, mode);
    res.json({ ok: true, input: { kloc, mode }, result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Стандартные маршруты
app.use("/", indexRouter);
app.use("/users", usersRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
