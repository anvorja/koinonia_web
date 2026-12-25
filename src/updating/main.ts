import "@/index.css"
import { waitForService } from "@/updating/waitForService"

waitForService({
  path: location.pathname,
  say: (message) => {
    const detail = document.getElementById("detail")
    if (detail) detail.textContent = message
  },
  go: (address) => (address ? location.replace(address) : location.reload()),
})
