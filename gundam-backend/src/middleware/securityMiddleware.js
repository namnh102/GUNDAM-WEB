// Security enhancements for the backend
const express = require("express");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
// const mongoSanitize = require("express-mongo-sanitize"); // Commented out - Incompatible with Express 5
// const xss = require("xss-clean"); // Commented out - Incompatible with Express 5
const hpp = require("hpp");

// Apply to all routes
const securityMiddleware = (app) => {
  // Set security HTTP headers
  app.use(helmet());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again after 15 minutes",
  });
  app.use("/api", limiter);

  // Data sanitization against NoSQL query injection
  // app.use(mongoSanitize()); // Commented out - Incompatible with Express 5

  // Data sanitization against XSS
  // app.use(xss()); // Commented out - Incompatible with Express 5

  // Prevent parameter pollution
  app.use(
    hpp({
      whitelist: [
        "price",
        "rating",
        "sort",
        "limit",
        "page",
        "fields",
      ],
    })
  );
};

module.exports = securityMiddleware;

