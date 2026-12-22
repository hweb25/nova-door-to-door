import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "leaflet/dist/leaflet.css";
import "./i18n"; // Import i18n configuration
import { installAuthedFetch } from "./lib/authed-fetch";

installAuthedFetch();

document.title = "Nova - Door to Door Solution";

createRoot(document.getElementById("root")!).render(<App />);
// Cache bust: 1753470804
