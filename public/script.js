const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const themeToggleButton = document.getElementById("theme-toggle");
const lightIcon = document.getElementById("theme-icon-light");
const darkIcon = document.getElementById("theme-icon-dark");
const welcomeScreen = document.getElementById("welcome-screen");

// We will keep the conversation history here
const conversation = [];

// Theme toggle logic
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode");
    lightIcon.style.display = "none";
    darkIcon.style.display = "block";
  } else {
    document.body.classList.remove("dark-mode");
    lightIcon.style.display = "block";
    darkIcon.style.display = "none";
  }
}

themeToggleButton.addEventListener("click", () => {
  const isDarkMode = document.body.classList.contains("dark-mode");
  const newTheme = isDarkMode ? "light" : "dark";
  localStorage.setItem("theme", newTheme);
  applyTheme(newTheme);
});

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Hide welcome screen on first message
  if (welcomeScreen) welcomeScreen.style.display = "none";

  // Add user message to conversation history and display it
  conversation.push({ role: "user", text: userMessage });
  appendMessage("user", userMessage);
  input.value = "";

  // Show a thinking indicator and get a reference to it
  const thinkingMessage = appendMessage("bot", "");
  thinkingMessage.classList.add("thinking");
  // Add animated dots
  thinkingMessage.innerHTML = "<span>.</span><span>.</span><span>.</span>";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ conversation }),
    });

    if (!res.ok) {
      throw new Error("Failed to get response from server.");
    }

    const data = await res.json();

    if (data.result) {
      // Add AI response to conversation history and update the message
      conversation.push({ role: "model", text: data.result });
      thinkingMessage.classList.remove("thinking"); // Remove thinking class to show bot icon
      // Parse markdown to HTML and set it
      thinkingMessage.innerHTML = marked.parse(data.result);
    } else {
      thinkingMessage.classList.remove("thinking");
      thinkingMessage.innerHTML = ""; // Clear dots
      thinkingMessage.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    console.error("Error:", error);
    thinkingMessage.classList.remove("thinking");
    thinkingMessage.innerHTML = ""; // Clear dots
    thinkingMessage.textContent = "Failed to get response from server.";
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.classList.add("new-message"); // Add class for animation
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the message element
}

// On page load, check for saved theme preference
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);

  // Add event listeners to suggestion chips
  const suggestionChips = document.querySelectorAll(".chip");
  suggestionChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const message = chip.textContent;
      input.value = message;
      // Directly submit the form
      form.dispatchEvent(new Event("submit", { cancelable: true }));
    });
  });
});
