const form = document.querySelector(".comment-form");
const submitButton = form.querySelector("button");
const submissionStatus = document.getElementById("submission-status");
const commentList = document.getElementById("comment-list");
const listStatus = document.getElementById("comment-list-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const name = form.elements["display-name"];
  const message = form.elements.message;
  name.value = name.value.trim();
  message.value = message.value.trim();
  if (!form.reportValidity()) return;

  const fields = new URLSearchParams(new FormData(form));
  submitButton.disabled = true;
  submissionStatus.textContent = "שולח תגובה…";

  try {
    const response = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: fields,
    });
    if (!response.ok) throw new Error("Submission failed");
    form.reset();
    submissionStatus.textContent = "התגובה התקבלה וממתינה לאישור.";
  } catch {
    submissionStatus.textContent = "לא הצלחנו לשלוח את התגובה. אפשר לנסות שוב.";
  } finally {
    submitButton.disabled = false;
  }
});

async function loadComments() {
  listStatus.textContent = "טוען תגובות…";
  try {
    const response = await fetch("/comments.json");
    if (!response.ok) throw new Error("Comments unavailable");

    const comments = await response.json();
    const items = comments.map(({ name, message }) => {
      if (typeof name !== "string" || typeof message !== "string") {
        throw new Error("Invalid comment");
      }
      const item = document.createElement("li");
      item.className = "card";
      const author = document.createElement("strong");
      author.dir = "auto";
      author.textContent = name;
      const text = document.createElement("p");
      text.dir = "auto";
      text.textContent = message;
      item.append(author, text);
      return item;
    });
    commentList.replaceChildren(...items);
    listStatus.textContent = items.length ? "" : "עדיין אין תגובות שפורסמו.";
  } catch {
    listStatus.textContent = "לא הצלחנו לטעון את התגובות כרגע.";
  }
}

loadComments();
