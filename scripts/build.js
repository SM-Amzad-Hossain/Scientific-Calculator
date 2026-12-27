#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const source = path.join(root, "www");
const destination = path.join(root, "dist");

if (!fs.existsSync(path.join(source, "index.html"))) {
  console.error("Missing www/index.html");
  process.exit(1);
}

// Capacitor serves this directory inside the Android WebView.
fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });
fs.cpSync(source, destination, { recursive: true });

console.log("Built dist/ from www/");
