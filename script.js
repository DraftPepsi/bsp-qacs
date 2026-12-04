const audio = document.getElementById("audio");
const status = document.getElementById("status");
const playButton = document.getElementById("playButton");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const cover = document.getElementById("cover");
const personName = document.getElementById("personName");
const subtitle = document.querySelector(".subtitle");

// One song for the entire QACS team.
const QACS = {
  name: "Merry Christmas QACS team!",
  audio: "qacs.wav",
  cover: "qacs.png",
  subtitle: "A little Christmas gift for the entire QACS team. Wishing everyone a joyful Christmas and a wonderful New Year!"
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function setPlayButton() {
  playButton.textContent = "";
  playButton.classList.remove("is-playing");
  playButton.setAttribute("aria-label", "Play audio");
}

function setStopButton() {
  playButton.textContent = "";
  playButton.classList.add("is-playing");
  playButton.setAttribute("aria-label", "Stop audio");
}

function resetAudio() {
  audio.pause();
  audio.currentTime = 0;

  progress.value = 0;
  currentTime.textContent = "0:00";

  setPlayButton();
}

function showError(message) {
  audio.pause();

  playButton.disabled = true;
  progress.disabled = true;

  setPlayButton();

  progress.value = 0;
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";

  status.textContent = message;
}

personName.textContent = QACS.name;

if (subtitle) {
  subtitle.textContent = QACS.subtitle || "Your audio message";
}

document.title = QACS.name;

audio.src = `audio/${QACS.audio}`;
cover.src = `covers/${QACS.cover}`;
cover.alt = "QACS Christmas cover";

audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
  status.textContent = "Tap play to listen";

  playButton.disabled = false;
  progress.disabled = false;
});

audio.addEventListener("canplay", () => {
  playButton.disabled = false;
});

audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);

  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    progress.value = (audio.currentTime / audio.duration) * 100;
  }
});

progress.addEventListener("input", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime =
      (Number(progress.value) / 100) * audio.duration;
  }
});

playButton.addEventListener("click", async () => {
  if (!audio.paused) {
    resetAudio();
    status.textContent = "Audio stopped";
    return;
  }

  try {
    audio.currentTime = 0;

    status.textContent = "Starting audio...";
    await audio.play();
  } catch (error) {
    console.error("Playback error:", error);
    status.textContent = "Playback failed. Please try again.";
  }
});

audio.addEventListener("play", () => {
  setStopButton();
  status.textContent = "Playing your Christmas song";
});

audio.addEventListener("pause", () => {
  setPlayButton();
});

audio.addEventListener("ended", () => {
  resetAudio();
  status.textContent = "Merry Christmas, QACS!";
});

audio.addEventListener("error", () => {
  const errorCode = audio.error?.code;

  console.error("Audio loading error:", audio.error);

  const messages = {
    1: "Audio loading was cancelled.",
    2: "Network error while loading audio.",
    3: "The audio file could not be decoded.",
    4: "Audio format or file URL is not supported."
  };

  showError(
    messages[errorCode] ||
    "Audio could not load. Check the filename and file path."
  );
});

cover.addEventListener("error", () => {
  cover.alt = "Cover image unavailable";
});

audio.load();