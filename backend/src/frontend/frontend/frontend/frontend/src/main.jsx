import React from "react";
import ReactDOM from "react-dom/client";
import TronexPanel from "./pages/TronexPanel.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TronexPanel isOwner={true} />
  </React.StrictMode>
);
