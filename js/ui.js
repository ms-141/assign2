// Toast messages and dialog behaviour

let toastTimer;

// Show a message for x seconds
export function toast(message) {
  const toastElement = document.querySelector("#toast");
  toastElement.textContent = message;
  toastElement.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastElement.hidden = true;
  }, 3000);
}

// Open About and close dialogs when their backdrop is clicked
export function setupDialogs() {
  const aboutLink = document.querySelector("#about-link");
  const aboutDialog = document.querySelector("#about");

  aboutLink.addEventListener("click", (event) => {
    event.preventDefault();
    aboutDialog.showModal();
  });

  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  });
}
