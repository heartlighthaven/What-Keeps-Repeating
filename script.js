const steps = [
  { key: "trigger", label: "Trigger", prompt: "What happened?" },
  { key: "thought", label: "Thought", prompt: "What did your mind say in that moment?" },
  { key: "emotion", label: "Emotion", prompt: "What did you feel?" },
  { key: "reaction", label: "Reaction", prompt: "What did you do next?" },
  { key: "outcome", label: "Outcome", prompt: "What happened because of that?" }
];

const reflectionQuestions = [
  "What part of this feels familiar?",
  "What does this pattern protect you from?",
  "What does it give you for a moment?",
  "What does it take from you over time?",
  "If this repeats, where might it lead next?",
  "If you wanted to interrupt this gently, where would you begin?"
];

let currentStep = 0;
let currentQuestion = 0;

const answers = {
  trigger: "",
  thought: "",
  emotion: "",
  reaction: "",
  outcome: ""
};

const reflectionAnswers = new Array(reflectionQuestions.length).fill("");

const stepIndicator = document.getElementById("stepIndicator");
const stepCount = document.getElementById("stepCount");
const stepLabel = document.getElementById("stepLabel");
const stepPrompt = document.getElementById("stepPrompt");
const stepInput = document.getElementById("stepInput");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");

const inputCard = document.getElementById("inputCard");
const reflectionCard = document.getElementById("reflectionCard");
const loopGrid = document.getElementById("loopGrid");
const repeatLine = document.getElementById("repeatLine");

const guidedLabel = document.getElementById("guidedLabel");
const guidedQuestion = document.getElementById("guidedQuestion");
const guidedAnswer = document.getElementById("guidedAnswer");
const prevQuestionBtn = document.getElementById("prevQuestionBtn");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");

const printBtn = document.getElementById("printBtn");
const downloadBtn = document.getElementById("downloadBtn");
const editBtn = document.getElementById("editBtn");
const restartBtn = document.getElementById("restartBtn");
const printAnswers = document.getElementById("printAnswers");

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderIndicator() {
  stepIndicator.innerHTML = "";
  steps.forEach((step, index) => {
    const dot = document.createElement("div");
    dot.className = "dot";
    if (index < currentStep) dot.classList.add("done");
    if (index === currentStep) dot.classList.add("active");
    stepIndicator.appendChild(dot);
  });
}

function renderStep() {
  const step = steps[currentStep];
  stepCount.textContent = `Step ${currentStep + 1} of ${steps.length}`;
  stepLabel.textContent = step.label;
  stepPrompt.textContent = step.prompt;
  stepInput.value = answers[step.key] || "";
  backBtn.style.visibility = currentStep === 0 ? "hidden" : "visible";
  nextBtn.textContent = currentStep === steps.length - 1 ? "Show My Reflection" : "Continue";
  renderIndicator();
}

function saveCurrentAnswer() {
  const key = steps[currentStep].key;
  answers[key] = stepInput.value.trim();
}

function generateRepeatLine() {
  const outcome = answers.outcome || "this outcome";
  const trigger = answers.trigger || "this moment";
  return `This may continue when "${outcome}" starts to feel like the next "${trigger}" again.`;
}

function renderLoopGrid() {
  loopGrid.innerHTML = "";
  steps.forEach((step) => {
    const box = document.createElement("div");
    box.className = "loop-box";
    box.innerHTML = `
      <h3>${escapeHtml(step.label)}</h3>
      <p>${escapeHtml(answers[step.key] || "—")}</p>
    `;
    loopGrid.appendChild(box);
  });
}

function saveCurrentReflectionAnswer() {
  reflectionAnswers[currentQuestion] = guidedAnswer.value.trim();
}

function renderGuidedQuestion() {
  guidedLabel.textContent = `Reflection question ${currentQuestion + 1} of ${reflectionQuestions.length}`;
  guidedQuestion.textContent = reflectionQuestions[currentQuestion];
  guidedAnswer.value = reflectionAnswers[currentQuestion] || "";
  prevQuestionBtn.style.visibility = currentQuestion === 0 ? "hidden" : "visible";
  nextQuestionBtn.textContent = currentQuestion === reflectionQuestions.length - 1 ? "Finish" : "Next";
}

function renderPrintAnswers() {
  let html = `<h2 style="font-family:'Playfair Display', serif; margin-top:26px;">Reflection Responses</h2>`;
  reflectionQuestions.forEach((question, index) => {
    const answer = reflectionAnswers[index] || "No written response.";
    html += `
      <div style="margin-bottom:18px;">
        <strong>${index + 1}. ${escapeHtml(question)}</strong>
        <p style="margin-top:6px;">${escapeHtml(answer)}</p>
      </div>
    `;
  });
  printAnswers.innerHTML = html;
}

function showReflection() {
  renderLoopGrid();
  repeatLine.textContent = generateRepeatLine();
  renderGuidedQuestion();
  renderPrintAnswers();
  inputCard.classList.add("hidden");
  reflectionCard.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showEditor() {
  reflectionCard.classList.add("hidden");
  inputCard.classList.remove("hidden");
  renderStep();
}

function resetAll() {
  Object.keys(answers).forEach(key => answers[key] = "");
  reflectionAnswers.fill("");
  currentStep = 0;
  currentQuestion = 0;
  reflectionCard.classList.add("hidden");
  inputCard.classList.remove("hidden");
  renderStep();
}

function buildDownloadText() {
  const lines = [
    "WHAT KEEPS REPEATING",
    "",
    "PATTERN LOOP",
    `Trigger: ${answers.trigger}`,
    `Thought: ${answers.thought}`,
    `Emotion: ${answers.emotion}`,
    `Reaction: ${answers.reaction}`,
    `Outcome: ${answers.outcome}`,
    "",
    `Reflection: ${generateRepeatLine()}`,
    "",
    "GUIDED REFLECTION"
  ];

  reflectionQuestions.forEach((q, i) => {
    lines.push(`${i + 1}. ${q}`);
    lines.push(reflectionAnswers[i] || "");
    lines.push("");
  });

  return lines.join("\n");
}

function downloadTextFile() {
  saveCurrentReflectionAnswer();
  renderPrintAnswers();

  const content = buildDownloadText();
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "what-keeps-repeating.txt";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

nextBtn.addEventListener("click", () => {
  saveCurrentAnswer();

  if (!answers[steps[currentStep].key]) {
    stepInput.focus();
    return;
  }

  if (currentStep < steps.length - 1) {
    currentStep += 1;
    renderStep();
  } else {
    showReflection();
  }
});

backBtn.addEventListener("click", () => {
  saveCurrentAnswer();
  if (currentStep > 0) {
    currentStep -= 1;
    renderStep();
  }
});

prevQuestionBtn.addEventListener("click", () => {
  saveCurrentReflectionAnswer();
  if (currentQuestion > 0) {
    currentQuestion -= 1;
    renderGuidedQuestion();
  }
});

nextQuestionBtn.addEventListener("click", () => {
  saveCurrentReflectionAnswer();

  if (currentQuestion < reflectionQuestions.length - 1) {
    currentQuestion += 1;
    renderGuidedQuestion();
  } else {
    nextQuestionBtn.textContent = "Complete";
  }

  renderPrintAnswers();
});

printBtn.addEventListener("click", () => {
  saveCurrentReflectionAnswer();
  renderPrintAnswers();
  window.print();
});

downloadBtn.addEventListener("click", downloadTextFile);
editBtn.addEventListener("click", showEditor);
restartBtn.addEventListener("click", resetAll);

renderStep();