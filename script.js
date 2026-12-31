
const authPage = document.getElementById("authPage");
const appPage = document.getElementById("appPage");
const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");

let isSignup = false;
let currentMap = null;

/* LOGIN AND SIGNUP */
document.getElementById("loginTab").addEventListener("click", () => setAuthMode(false));
document.getElementById("signupTab").addEventListener("click", () => setAuthMode(true));

function setAuthMode(signup) {
  isSignup = signup;
  document.getElementById("loginTab").classList.toggle("active", !signup);
  document.getElementById("signupTab").classList.toggle("active", signup);
  document.getElementById("nameField").hidden = !signup;
  document.getElementById("studentName").required = signup;
  document.getElementById("authTitle").textContent = signup ? "Create your account" : "Welcome back!";
  document.getElementById("authSubtitle").textContent = signup
    ? "Start your smarter learning journey."
    : "Continue your learning journey.";
  document.getElementById("authSubmit").innerHTML = signup
    ? 'Create my account <span>→</span>'
    : 'Login to StudyMate <span>→</span>';
  authMessage.textContent = "";
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  const email = document.getElementById("studentEmail").value.trim();
  const password = document.getElementById("studentPassword").value;

  if (password.length < 6) {
    authMessage.textContent = "Password must contain at least 6 characters.";
    return;
  }

  let student = JSON.parse(localStorage.getItem("studyMateStudent") || "null");

  if (isSignup) {
    if (!name) {
      authMessage.textContent = "Please enter your name.";
      return;
    }

    student = { name, email };
    localStorage.setItem("studyMateStudent", JSON.stringify(student));
  } else {
    if (!student || student.email !== email) {
      authMessage.textContent = "Account not found. Please create an account first.";
      return;
    }
  }

  openApp(student);
});

function openApp(student) {
  const name = student.name || "Student";
  authPage.hidden = true;
  appPage.hidden = false;

  document.getElementById("welcomeName").textContent = name;
  document.getElementById("topUserName").textContent = name;
  document.getElementById("userAvatar").textContent = name.charAt(0).toUpperCase();

  showPage("dashboard");
  renderLibrary();
  refreshIcons();
}

/* NAVIGATION */
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active-page", page.id === pageId);
  });

  document.querySelectorAll(".nav-item[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });

  const names = {
    dashboard: "Dashboard",
    revision: "Revision Studio",
    concept: "Concept Mapper",
    library: "My Library"
  };

  document.getElementById("pageName").textContent = names[pageId] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.open));
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  appPage.hidden = true;
  authPage.hidden = false;
  authForm.reset();
  setAuthMode(false);
});

/* REVISION GENERATOR */
document.getElementById("generateRevision").addEventListener("click", () => {
  const notes = document.getElementById("notesInput").value.trim();

  if (!notes) {
    alert("Please paste your study notes first!");
    return;
  }

  const sentences = notes
    .replace(/\n+/g, ". ")
    .split(/[.!?]+/)
    .map(item => item.trim())
    .filter(item => item.length > 10);

  const output = document.getElementById("summaryOutput");
  output.innerHTML = "";

  const list = document.createElement("ul");
  sentences.slice(0, 12).forEach(sentence => {
    const item = document.createElement("li");
    item.textContent = sentence;
    list.appendChild(item);
  });

  if (!sentences.length) {
    const item = document.createElement("li");
    item.textContent = notes;
    list.appendChild(item);
  }

  output.appendChild(list);
  document.getElementById("revisionResult").hidden = true;
  document.getElementById("revisionOutput").hidden = false;
});

document.getElementById("saveRevision").addEventListener("click", () => {
  const notes = document.getElementById("notesInput").value.trim();
  if (!notes) return;

  saveMaterial({
    type: "Revision notes",
    title: "Revision - " + notes.slice(0, 35),
    content: notes
  });

  alert("Your revision notes have been saved!");
});

/* CONCEPT MAP DATA */
function getTopicData(topic) {
  const key = topic.toLowerCase();

  const presets = [
    {
      match: ["machine learning", "ml"],
      branches: [
        ["Types", ["Supervised", "Unsupervised"]],
        ["Algorithms", ["Decision Tree", "K-Means"]],
        ["Process", ["Training", "Prediction"]],
        ["Applications", ["Healthcare", "Recommendations"]]
      ]
    },
    {
      match: ["artificial intelligence", "ai"],
      branches: [
        ["Branches", ["Machine Learning", "Deep Learning"]],
        ["Techniques", ["NLP", "Computer Vision"]],
        ["Process", ["Data", "Learning"]],
        ["Applications", ["Robotics", "Healthcare"]]
      ]
    },
    {
      match: ["java"],
      branches: [
        ["Basics", ["Variables", "Data Types"]],
        ["OOP", ["Class", "Object"]],
        ["Control Flow", ["Loops", "Conditions"]],
        ["Applications", ["Web Apps", "Desktop Apps"]]
      ]
    },
    {
      match: ["database management", "dbms", "database"],
      branches: [
        ["Database", ["Tables", "Records"]],
        ["SQL", ["Queries", "Joins"]],
        ["Keys", ["Primary Key", "Foreign Key"]],
        ["Operations", ["Insert", "Update"]]
      ]
    },
    {
      match: ["data science"],
      branches: [
        ["Data", ["Collection", "Cleaning"]],
        ["Analysis", ["Statistics", "Patterns"]],
        ["Tools", ["Python", "SQL"]],
        ["Applications", ["Prediction", "Visualisation"]]
      ]
    }
  ];

  const found = presets.find(item => item.match.some(word => key.includes(word)));

  if (found) return found.branches;

  return [
    ["Fundamentals", ["Basic Ideas", "Definitions"]],
    ["Key Concepts", ["Main Features", "Principles"]],
    ["Process", ["Methods", "Steps"]],
    ["Applications", ["Real-life Uses", "Examples"]]
  ];
}

/* BUILD VISUAL CONCEPT MAP */
document.getElementById("generateConcept").addEventListener("click", () => {
  const topic = document.getElementById("topicInput").value.trim();

  if (!topic) {
    alert("Please enter a topic first!");
    return;
  }

  buildConceptMap(topic);
});

document.querySelectorAll(".example-topic").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById("topicInput").value = button.textContent;
    buildConceptMap(button.textContent);
  });
});

function buildConceptMap(topic) {
  const branches = getTopicData(topic);
  const mapNodes = document.getElementById("mapNodes");
  const svg = document.getElementById("mapLines");

  mapNodes.innerHTML = "";
  svg.innerHTML = "";

  document.getElementById("mapTitle").textContent = topic + " — Concept Map";
  document.getElementById("conceptResult").hidden = true;
  document.getElementById("mapCanvas").hidden = false;
  document.getElementById("nodeInfo").hidden = true;

  const positions = [
    { x: 50, y: 50, type: "main" },
    { x: 50, y: 15, type: "branch" },
    { x: 81, y: 35, type: "branch" },
    { x: 72, y: 79, type: "branch" },
    { x: 20, y: 79, type: "branch" },
    { x: 19, y: 32, type: "leaf" },
    { x: 33, y: 9, type: "leaf" },
    { x: 91, y: 59, type: "leaf" },
    { x: 43, y: 91, type: "leaf" }
  ];

  const nodeData = [
    {
      title: topic,
      description: "This is the main topic. The other concepts in this map are connected to it."
    }
  ];

  branches.forEach((branch, index) => {
    nodeData.push({
      title: branch[0],
      description: branch[0] + " is an important area connected to " + topic + "."
    });

    branch[1].forEach(leaf => {
      nodeData.push({
        title: leaf,
        description: leaf + " is a related idea under " + branch[0] + ". Explore how it connects to " + topic + "."
      });
    });
  });

  // Place main topic
  const main = createNode(nodeData[0], positions[0], "main-node", 0);
  mapNodes.appendChild(main);

  // Four branch nodes
  branches.forEach((branch, index) => {
    const branchIndex = index + 1;
    const branchNode = createNode(
      nodeData[branchIndex],
      positions[branchIndex],
      "branch-node",
      branchIndex
    );
    mapNodes.appendChild(branchNode);

    // Connect main topic to branch
    drawLine(positions[0], positions[branchIndex]);

    // Related leaf nodes
    const firstLeafIndex = 5 + index;

    if (index < 4) {
      const leaf = nodeData[firstLeafIndex];
      const leafNode = createNode(
        leaf,
        positions[firstLeafIndex],
        "leaf-node",
        firstLeafIndex
      );
      mapNodes.appendChild(leafNode);
      drawLine(positions[branchIndex], positions[firstLeafIndex]);
    }
  });

  currentMap = { topic, branches };
  document.getElementById("saveConcept").disabled = false;
  document.getElementById("nodeInfo").hidden = true;
  refreshIcons();
}

function createNode(data, position, className, index) {
  const button = document.createElement("button");
  button.className = "map-node " + className;
  button.style.left = position.x + "%";
  button.style.top = position.y + "%";
  button.textContent = data.title;
  button.type = "button";

  button.addEventListener("click", () => {
    document.querySelectorAll(".map-node").forEach(node => node.classList.remove("selected"));
    button.classList.add("selected");

    const info = document.getElementById("nodeInfo");
    info.innerHTML = "";
    const title = document.createElement("strong");
    title.textContent = data.title;
    const description = document.createElement("span");
    description.textContent = data.description;
    info.append(title, description);
    info.hidden = false;
  });

  return button;
}

function drawLine(start, end) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", start.x + "%");
  line.setAttribute("y1", start.y + "%");
  line.setAttribute("x2", end.x + "%");
  line.setAttribute("y2", end.y + "%");
  document.getElementById("mapLines").appendChild(line);
}

/* SAVE CONCEPT MAP */
document.getElementById("saveConcept").addEventListener("click", () => {
  if (!currentMap) return;

  saveMaterial({
    type: "Concept map",
    title: "Concept map - " + currentMap.topic,
    content: JSON.stringify(currentMap)
  });

  alert("Your concept map has been saved!");
});

/* LIBRARY */
function getSavedMaterials() {
  return JSON.parse(localStorage.getItem("studyMateLibrary") || "[]");
}

function saveMaterial(material) {
  const saved = getSavedMaterials();
  saved.unshift({
    ...material,
    id: Date.now()
  });
  localStorage.setItem("studyMateLibrary", JSON.stringify(saved));
  renderLibrary();
}

function renderLibrary() {
  const saved = getSavedMaterials();
  const container = document.getElementById("savedList");

  document.getElementById("savedCount").textContent = saved.length;
  container.innerHTML = "";

  if (saved.length === 0) {
    container.innerHTML = `
      <div class="library-empty">
        <div>📚</div>
        <h3>Your library is waiting!</h3>
        <p>Save a revision or concept map to see it here.</p>
      </div>`;
    return;
  }

  saved.forEach(item => {
    const card = document.createElement("div");
    card.className = "saved-item";

    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.title;
    const type = document.createElement("p");
    type.textContent = item.type;
    details.append(title, type);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      const updated = getSavedMaterials().filter(savedItem => savedItem.id !== item.id);
      localStorage.setItem("studyMateLibrary", JSON.stringify(updated));
      renderLibrary();
    });

    card.append(details, deleteButton);
    container.appendChild(card);
  });
}

/* ICONS */
function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

refreshIcons();
