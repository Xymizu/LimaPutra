import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter } from "react-router-dom"

import "./index.css"
import App from "./App"
import { applyAccent, applyTheme, getSettings } from "./lib/settings"

const initialSettings = getSettings()
applyTheme(initialSettings.theme)
applyAccent(initialSettings.accent)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
)
