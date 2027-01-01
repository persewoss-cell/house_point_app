import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { registerServiceWorker } from "./lib/install.js";
import "@fontsource/jua/index.css";
import "./fonts/fonts.css";
import "./styles.css";

registerServiceWorker();
createRoot(document.getElementById("root")).render(<App />);
