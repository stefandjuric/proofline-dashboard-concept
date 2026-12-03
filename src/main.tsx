import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ReviewDesk } from "./ReviewDesk";
import "./styles.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("missing root");
}

createRoot(root).render(
  <StrictMode>
    <ReviewDesk />
  </StrictMode>,
);
