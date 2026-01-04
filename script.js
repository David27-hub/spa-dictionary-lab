// DOM Elements
const form = document.getElementById("search-form");
const input = document.getElementById("word-input");
const errorMessage = document.getElementById("error-message");

const wordTitle = document.getElementById("word-title");
const phonetic = document.getElementById("phonetic");
const audio = document.getElementById("audio");
const definitionsDiv = document.getElementById("definitions");
const synonymsDiv = document.getElementById("synonyms");
const savedList = document.getElementById("saved-words");

// Array to hold saved words
let savedWords = [];

// Event listener for form submission
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const word = input.value.trim();
  if (!word) {
    showError("Please enter a word to search.");
    return;
  }
  fetchWord(word);
});

// Fetch word data from Free Dictionary API
function fetchWord(word) {
  clearResults();
  errorMessage.classList.add("hidden");

  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Word not found");
      }
      return response.json();
    })
    .then((data) => displayWord(data[0]))
    .catch((error) => showError(error.message));
}

// Display word details
function displayWord(data) {
  wordTitle.textContent = data.word;
  phonetic.textContent = data.phonetics[0]?.text || "Pronunciation not available";

  if (data.phonetics[0]?.audio) {
    audio.src = data.phonetics[0].audio;
    audio.classList.remove("hidden");
  } else {
    audio.classList.add("hidden");
    audio.src = "";
  }

  // Display definitions
  definitionsDiv.innerHTML = "";
  data.meanings.forEach((meaning) => {
    meaning.definitions.forEach((def) => {
      const p = document.createElement("p");
      p.innerHTML = `<strong>${meaning.partOfSpeech}:</strong> ${def.definition} ${
        def.example ? `<em>Example: ${def.example}</em>` : ""
      }`;
      definitionsDiv.appendChild(p);
    });
  });

  // Display synonyms
  const synonyms = data.meanings.flatMap((meaning) =>
    meaning.definitions.flatMap((def) => def.synonyms || [])
  );

  synonymsDiv.innerHTML = "";
  if (synonyms.length > 0) {
    synonymsDiv.innerHTML = "<h3>Synonyms:</h3>";
    synonyms.forEach((syn) => {
      const span = document.createElement("span");
      span.textContent = syn;
      span.addEventListener("click", () => fetchWord(syn));
      synonymsDiv.appendChild(span);
    });
  } else {
    synonymsDiv.innerHTML = "<p>No synonyms found.</p>";
  }

  // Add save button
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "⭐ Save Word";
  saveBtn.addEventListener("click", () => saveWord(data.word));
  definitionsDiv.appendChild(saveBtn);
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

// Clear previous results
function clearResults() {
  wordTitle.textContent = "";
  phonetic.textContent = "";
  audio.classList.add("hidden");
  audio.src = "";
  definitionsDiv.innerHTML = "";
  synonymsDiv.innerHTML = "";
}

// Save a word
function saveWord(word) {
  if (!savedWords.includes(word)) {
    savedWords.push(word);
    renderSavedWords();
  }
}

// Render saved words list
function renderSavedWords() {
  savedList.innerHTML = "";
  savedWords.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    li.addEventListener("click", () => fetchWord(word));
    savedList.appendChild(li);
  });
}
