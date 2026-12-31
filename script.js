
const authPage = document.getElementById("authPage");
const appPage = document.getElementById("appPage");

let signupMode = false;
let student = null;
let savedMaterials = [];

// LOGIN AND SIGNUP
document.getElementById("loginTab").onclick = () => {
  setAuthMode(false);
};

document.getElementById("signupTab").onclick = () => {
  setAuthMode(true);
};

function setAuthMode(isSignup) {
  signupMode = isSignup;

  document.getElementById("loginTab").classList.toggle("active", !isSignup);
  document.getElementById("signupTab").classList.toggle("active", isSignup);

  document.getElementById("nameGroup").hidden = !isSignup;
  document.getElementById("studentName").required = isSignup;

  document.getElementById("authTitle").textContent =
    isSignup ? "Create your account" : "Welcome back!";

  document.getElementById("authSubtitle").textContent =
    isSignup
      ? "Create your student profile to get started."
      : "Sign in to continue your learning journey.";

  document.getElementById("authSubmit").innerHTML =
    isSignup
      ? 'Create Account <i class="fa-solid fa-arrow-right"></i>'
      : 'Sign In <i class="fa-solid fa-arrow-right"></i>';

  document.getElementById("authMessage").textContent = "";
}

// DEMO STUDENT LOGIN
document.getElementById("authForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const email = document.getElementById("studentEmail").value.trim();
  const password = document.getElementById("studentPassword").value;
  const name = document.getElementById("studentName").value.trim();
  const message = document.getElementById("authMessage");

  if (signupMode && !name) {
    message.textContent = "Please enter your full name.";
    message.style.color = "#d34c65";
    return;
  }

  if (password.length < 6) {
    message.textContent = "Password must contain at least 6 characters.";
    message.style.color = "#d34c65";
    return;
  }

  student = {
    name: signupMode ? name : email.split("@")[0],
    email: email
  };

  // Demo profile only, not secure authentication.
  localStorage.setItem("studyMateStudent", JSON.stringify(student));

  openDashboard();
});

function openDashboard() {
  authPage.hidden = true;
  appPage.hidden = false;

  document.getElementById("welcomeName").textContent = student.name;
  document.getElementById("headerName").textContent = student.name;
  document.getElementById("avatar").textContent =
    student.name.charAt(0).toUpperCase();

  loadMaterials();
  updateCount();
  showPage("dashboard");
}

// NAVIGATION
const pageTitles = {
  dashboard: "Dashboard",
  revision: "Revision Studio",
  concept: "Concept Mapper",
  library: "My Library"
};

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active-page");
  });

  document.getElementById(pageName).classList.add("active-page");

  document.querySelectorAll(".nav-link[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  document.getElementById("pageTitle").textContent =
    pageTitles[pageName];

  if (pageName === "library") {
    displayLibrary();
  }

  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-link[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.open);
  });
});

// MOBILE MENU
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// SAVE MATERIALS
function loadMaterials() {
  try {
    savedMaterials = JSON.parse(
      localStorage.getItem("studyMateMaterials") || "[]"
    );

    if (!Array.isArray(savedMaterials)) {
      savedMaterials = [];
    }
  } catch {
    savedMaterials = [];
  }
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

  updateCount();
  alert("Material saved successfully!");
}

function updateCount() {
  document.getElementById("savedCount").textContent =
    savedMaterials.length;

  const width = Math.min(savedMaterials.length * 10, 100);

  document.getElementById("progressFill").style.width =
    width + "%";
}

// SAFE TEXT DISPLAY
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// REVISION GENERATOR DEMO
let revisionContent = "";

document.getElementById("generateRevision").addEventListener("click", () => {
  const notes = document.getElementById("notesInput").value.trim();

  if (!notes) {
    alert("Please enter your study notes.");
    return;
  }

  const sentences = notes
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 0);

  if (sentences.length === 0) {
    alert("Please enter readable study notes.");
    return;
  }

  revisionContent = sentences.slice(0, 8).join("\n");

  document.getElementById("summaryOutput").innerHTML = `
    <ul>
      ${sentences.slice(0, 8).map(sentence =>
        `<li>${escapeHTML(sentence)}</li>`
      ).join("")}
    </ul>
    <p style="color:#89859a;font-size:11px;margin-top:15px;">
      Demo output: extracts the first eight sentences.
      AI-powered revision will be added with the backend.
    </p>
  `;

  document.getElementById("revisionResult").hidden = false;
});

document.getElementById("saveRevision").addEventListener("click", () => {
  if (revisionContent) {
    saveMaterial("Revision Notes", revisionContent);
  }
});

// CONCEPT MAPPER DEMO
let conceptTopic = "";

document.getElementById("generateConcept").addEventListener("click", () => {
  const topic = document.getElementById("topicInput").value.trim();

  if (!topic) {
    alert("Please enter a topic.");
    return;
  }

  conceptTopic = topic;

  document.getElementById("conceptOutput").innerHTML = `
    <div class="concept-map">
      <div class="concept-root">${escapeHTML(topic)}</div>
      <p style="margin:12px;color:#999;">↓ Related learning areas ↓</p>

      <div class="concept-branches">
        <div class="concept-branch">Basic Concepts</div>
        <div class="concept-branch">Applications</div>
        <div class="concept-branch">Advanced Topics</div>
      </div>

      <p style="color:#89859a;font-size:11px;margin-top:15px;">
        Demo concept map. Actual topic-specific AI connections
        will be added through the backend.
      </p>
    </div>
  `;

  document.getElementById("conceptResult").hidden = false;
});

document.getElementById("saveConcept").addEventListener("click", () => {
  if (conceptTopic) {
    saveMaterial(
      "Concept: " + conceptTopic,
      "Main Topic: " + conceptTopic +
      "\nRelated areas: Basic Concepts, Applications, Advanced Topics"
    );
  }
});

// MY LIBRARY
function displayLibrary() {
  const list = document.getElementById("savedList");

  if (savedMaterials.length === 0) {
    list.innerHTML = `
      <div class="empty-library">
        <i class="fa-regular fa-folder-open"></i>
        <h3>No saved materials yet</h3>
        <p>Your saved notes will appear here.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = savedMaterials.map(item => `
    <article class="library-item">
      <i class="fa-solid fa-bookmark" style="color:#7146d5;"></i>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.content)}</p>
      <small>Saved on ${escapeHTML(item.date)}</small>
    </article>
  `).join("");
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("studyMateStudent");
  student = null;

  appPage.hidden = true;
  authPage.hidden = false;

  document.getElementById("authForm").reset();
  setAuthMode(false);
});

// RESTORE DEMO SESSION
try {
  const storedStudent = JSON.parse(
    localStorage.getItem("studyMateStudent")
  );

  if (storedStudent && storedStudent.name && storedStudent.email) {
    student = storedStudent;
    openDashboard();
  }
} catch {
  localStorage.removeItem("studyMateStudent");
}
