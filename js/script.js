const API_BASE = "/api";

const menuButton = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");

menuButton?.addEventListener("click", () => {
  const isHidden = mobileMenu.classList.toggle("hidden");
  menuButton.setAttribute("aria-expanded", String(!isHidden));
});
mobileMenu?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}
function closeModal(modal) {
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}
document.querySelectorAll("[data-open-modal]").forEach(button => {
  button.addEventListener("click", () => {
    openModal(button.dataset.openModal);
    if (button.dataset.service) {
      const select = document.querySelector('#booking-form [name="service"]');
      if (select) select.value = button.dataset.service;
    }
  });
});
document.querySelectorAll("[data-close-modal]").forEach(button => {
  button.addEventListener("click", () => closeModal(button.closest(".modal")));
});
document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  });
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") document.querySelectorAll(".modal:not(.hidden)").forEach(closeModal);
});

function formDataToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function showStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}
async function sendForm({formId, endpoint, statusId, successMessage, modalId}) {
  const form = document.getElementById(formId);
  const status = document.getElementById(statusId);
  if (!form || !status) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    showStatus(status, "");

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(formDataToObject(form))
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to submit your request.");
      form.reset();
      showStatus(status, successMessage);
      if (modalId) {
        // Keep success feedback visible briefly before closing the modal.
        window.setTimeout(() => {
          const modal = document.getElementById(modalId);
          if (modal && !modal.classList.contains("hidden")) closeModal(modal);
          showStatus(status, "");
        }, 1800);
      }
    } catch (error) {
      showStatus(status, error.message || "Network error. Please try again.", true);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });
}

sendForm({
  formId: "contact-form",
  endpoint: "/contacts",
  statusId: "contact-status",
  successMessage: "Thank you! Your contact request has been received."
});
sendForm({
  formId: "quote-form",
  endpoint: "/quotes",
  statusId: "quote-status",
  successMessage: "Your quote request has been submitted.",
  modalId: "quote-modal"
});
sendForm({
  formId: "booking-form",
  endpoint: "/bookings",
  statusId: "booking-status",
  successMessage: "Your booking request has been submitted.",
  modalId: "booking-modal"
});
