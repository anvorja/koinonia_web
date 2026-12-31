import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "@/app/App"
import {
  resumePasswordChange,
  returnAfterSignIn,
} from "@/features/auth/api/session"
import "./index.css"

// The browser keeps the page as it was when going back, even after signing out.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) window.location.reload()
})

if (!resumePasswordChange()) {
  returnAfterSignIn()
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
