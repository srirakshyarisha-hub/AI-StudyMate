
const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");

function showPage(pageId) {
  pages.forEach(page => {
    page.classList.toggle("active-page", page.id === pageId);
  });

  navButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageId
    );
  });

  if (pageId === "saved") {
    displaySaved();
  }
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });
});

// Save materials in this browser
let savedMaterials = [];

try {
  savedMaterials = JSON.parse(
    localStorage.getItem("studyMateMaterials") || "[]"
  );

  if (!Array.isArray(savedMaterials)) {
    savedMaterials = [];
  }
} catch (error) {
  savedMaterials = [];
}

function saveMaterial(title, content) {
  savedMaterials.push({
    title: title,
    content: content,
    date: new Date().toLocaleDateString()
  });

  localStorage.setItem(
    "studyMateMaterials",
    JSON.stringify(savedMaterials)
  );

  alert("Material saved successfully!");
}

// Revision mode demo
const notesInput = document.getElementById("notesInput");
const revisionResult = document.getElementById("revisionResult");
const summaryOutput = document.getElementById("summaryOutput");

document.getElementById("generateRevision")
  .addEventListener("click", () => {

    const notes = notesInput.value.trim();

    if (!notes) {
      alert("Please enter your study notes first.");
      return;
    }

    const sentences = notes
      .split(/[.!?]+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 0);

    const summary = sentences.slice(0, 5);

    summaryOutput.innerHTML = `
      <h3>Quick Revision Points</h3>
      <ul>
        ${summary.map(sentence =>
          `<li>${escapeHTML(sentence)}</li>`
        ).join("")}
      </ul>
      <p><strong>Total sentences:</strong> ${sentences.length}</p>
      <p><em>Demo output: simple sentence extraction, not AI-generated.</em></p>
    `;

    revisionResult.hidden = false;
  });

document.getElementById("saveRevision")
  .addEventListener("click", () => {

    const content = summaryOutput.innerText;

    saveMaterial("Revision Notes", content);
  });

// Concept mapper demo
const topicInput = document.getElementById("topicInput");
const conceptResult = document.getElementById("conceptResult");
const conceptOutput = document.getElementById("conceptOutput");

let currentTopic = "";

document.getElementById("generateConcept")
  .addEventListener("click", () => {

    currentTopic = topicInput.value.trim();

    if (!currentTopic) {
      alert("Please enter a topic first.");
      return;
    }

    conceptOutput.innerHTML = `
      <div class="saved-item">
        <h3>${escapeHTML(currentTopic)}</h3>
        <p>Your main topic</p>
      </div>
      <p style="text-align:center;">↓</p>
      <div class="saved-item">
        <h3>Related concepts</h3>
        <p>Enter a topic and explore its subtopics,
        definitions and connections here.</p>
        <p><em>Demo output: AI concept generation will be
        connected through the backend later.</em></p>
      </div>
    `;

    conceptResult.hidden = false;
  });

document.getElementById("saveConcept")
  .addEventListener("click", () => {

    saveMaterial(
      "Concept: " + currentTopic,
      conceptOutput.innerText
    );
  });

// Display saved materials
function displaySaved() {
  const savedList = document.getElementById("savedList");

  if (savedMaterials.length === 0) {
    savedList.innerHTML =
      '<p class="empty-message">No saved materials yet.</p>';
    return;
  }

  savedList.innerHTML = savedMaterials.map(item => `
    <div class="saved-item">
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.content)}</p>
      <small>Saved on: ${escapeHTML(item.date)}</small>
    </div>
  `).join("");
}

// Prevent pasted text from being treated as HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}
