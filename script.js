// 1. Replace this with your own OMDb API key
const API_KEY = "14ed02d3"; // Get at https://www.omdbapi.com/apikey.aspx

// 2. Get DOM elements
const movieInput = document.getElementById("movieInput");
const micBtn = document.getElementById("micBtn");
const searchBtn = document.getElementById("searchBtn");
const micStatus = document.getElementById("micStatus");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const resultCard = document.getElementById("resultCard");
const moviePoster = document.getElementById("moviePoster");
const movieTitle = document.getElementById("movieTitle");
const movieYear = document.getElementById("movieYear");
const movieImdbRating = document.getElementById("movieImdbRating");
const movieGenre = document.getElementById("movieGenre");
const movieLanguage = document.getElementById("movieLanguage");
const movieActors = document.getElementById("movieActors");
const moviePlot = document.getElementById("moviePlot");
const speakBtn = document.getElementById("speakBtn");
const stopBtn = document.getElementById("stopBtn");

// 3. Speech Recognition (browser's Web Speech API)
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";         // English
  recognition.continuous = false;     // Stop after one phrase
  recognition.interimResults = false; // We only care about final result
} else {
  micStatus.textContent = "Speech recognition not supported in this browser.";
  micBtn.disabled = true;
}

// 4. Start listening when mic button is clicked
micBtn.addEventListener("click", () => {
  if (!recognition) return;
  try {
    recognition.start();
    micStatus.textContent = "Listening...";
    micBtn.textContent = "🟢";
  } catch (err) {
    micStatus.textContent = "Microphone error. Check permissions.";
    console.error(err);
  }
});

// 5. When speech recognition returns a result
recognition && (recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript.trim();
  movieInput.value = transcript;
  micStatus.textContent = "Recognized: " + transcript;
  micBtn.textContent = "🎤";
  // Immediately search after recognition
  searchMovie(transcript);
});

// 6. Handle errors and end of recognition
recognition && (recognition.onerror = (event) => {
  micStatus.textContent = "Speech error: " + event.error;
  micBtn.textContent = "🎤";
});

recognition && (recognition.onend = () => {
  micStatus.textContent = "Click the mic to start again";
  micBtn.textContent = "🎤";
});

// 7. Search button: manual search
searchBtn.addEventListener("click", () => {
  const query = movieInput.value.trim();
  if (query) {
    searchMovie(query);
  } else {
    showError("Please enter a movie name.");
  }
});

// 8. Function to search a movie using OMDb API
async function searchMovie(title) {
  showLoading();
  hideError();
  hideResult();

  const url = `https://www.omdbapi.com/?t=${encodeURIComponent(
    title
  )}&apikey=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === "False") {
      showError(data.Error);
      return;
    }

    // Fill the UI with movie data
    movieTitle.textContent = data.Title || "Unknown";
    movieYear.textContent = data.Year || "Unknown";
    movieImdbRating.textContent = data.imdbRating || "Unknown";
    movieGenre.textContent = data.Genre || "Unknown";
    movieLanguage.textContent = data.Language || "Unknown";
    movieActors.textContent = data.Actors || "Unknown";
    moviePlot.textContent = data.Plot || "Plot not available";

    // Poster
    if (data.Poster && data.Poster !== "N/A") {
      moviePoster.src = data.Poster;
      moviePoster.alt = data.Title + " poster";
    } else {
      moviePoster.src = "https://via.placeholder.com/300x450/222/444?text=No+Poster";
      moviePoster.alt = "No poster available";
    }

    showResult();

    // Create a voice-friendly sentence and speak it
    const sentence = `
      ${data.Title} was released in ${data.Year}.
      It has an IMDb rating of ${data.imdbRating}.
      The genre is ${data.Genre}.
      The language is ${data.Language}.
      The main actors are ${data.Actors}.
      The plot summary is: ${data.Plot}
    `.trim().replace(/\s+/g, " ");

    speakText(sentence);
  } catch (err) {
    showError("Network error or invalid API key.");
    console.error(err);
  }

  hideLoading();
}

// 9. Text-to-speech using SpeechSynthesis
const synth = window.speechSynthesis;

function speakText(text) {
  if (!synth) {
    showError("Text‑to‑speech not supported.");
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = 0.9;
  synth.speak(utter);
}

// 10. Stop speaking
stopBtn.addEventListener("click", () => {
  if (synth) {
    synth.cancel();
  }
});

// 11. UI helper functions
function showLoading() {
  loading.classList.remove("hidden");
}

function hideLoading() {
  loading.classList.add("hidden");
}

function showError(msg) {
  error.textContent = msg;
  error.classList.remove("hidden");
}

function hideError() {
  error.classList.add("hidden");
}

function showResult() {
  resultCard.classList.remove("hidden");
}

function hideResult() {
  resultCard.classList.add("hidden");
}