// Text to Speech Functionality
let speechSynthesis = window.speechSynthesis;
let currentUtterance = null;

const speakBtn = document.getElementById("speakBtn");
const stopSpeakBtn = document.getElementById("stopSpeakBtn");
const ttsText = document.getElementById("ttsText");
const ttsVoice = document.getElementById("ttsVoice");
const ttsStatus = document.getElementById("ttsStatus");

function showStatus(element, message, type) {
  element.textContent = message;
  element.className = "status-message show " + type;
  setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

// Enhanced voice mapping for better gender differentiation
const voiceProfiles = {
  female: { lang: "en-US", rate: 1.0, pitch: 1.2, volume: 1.0 },
  male: { lang: "en-US", rate: 1.0, pitch: 0.8, volume: 1.0 },
  "female-hindi": { lang: "hi-IN", rate: 0.85, pitch: 1.3, volume: 1.0 },
  "male-hindi": { lang: "hi-IN", rate: 0.95, pitch: 0.7, volume: 1.0 },
};

// Common Hindi voice names by gender (for better matching)
const hindiVoicePatterns = {
  female: [
    "female",
    "woman",
    "women",
    "दीप्ति",
    "deepthi",
    "deepika",
    "priya",
    "sita",
    "seeta",
    "kiran",
    "aishwarya",
    "anjali",
    "madhur",
    "soft",
    "gentle",
    "google हिंदी",
    "microsoft heera",
  ],
  male: [
    "male",
    "man",
    "men",
    "hindi",
    "हिंदी",
    "kumar",
    "kunal",
    "rahul",
    "amit",
    "vikas",
    "deep",
    "heavy",
    "strong",
    "bold",
    "google हिंदी",
    "microsoft hemant",
  ],
};

// Enhanced pronunciation for Hindi
function enhanceHindiPronunciation(text, gender) {
  let processedText = text;

  if (gender === "female") {
    // Softer, more melodic pacing for female voice
    processedText = processedText
      .replace(/([।,!?])/g, "$1 ")
      .replace(/\s+/g, " ")
      .replace(/(\S)\s+(\S)/g, "$1 $2"); // Ensure proper spacing
  } else {
    // More deliberate pacing for male voice
    processedText = processedText
      .replace(/([।,!?])/g, "$1  ")
      .replace(/\s+/g, " ")
      .replace(/(\S)\s+(\S)/g, "$1  $2"); // Slightly longer pauses
  }

  return processedText;
}

speakBtn.addEventListener("click", () => {
  const text = ttsText.value.trim();

  if (!text) {
    showStatus(ttsStatus, "Please enter some text to speak.", "error");
    return;
  }

  // Stop any ongoing speech
  speechSynthesis.cancel();

  const selectedVoice = ttsVoice.value;
  const profile = voiceProfiles[selectedVoice];
  const desiredGender = selectedVoice.split("-")[0];
  const isHindi = selectedVoice.includes("hindi");

  // Enhance text for better pronunciation
  let processedText = text;
  if (isHindi) {
    processedText = enhanceHindiPronunciation(text, desiredGender);
  }

  currentUtterance = new SpeechSynthesisUtterance(processedText);
  currentUtterance.lang = profile.lang;
  currentUtterance.rate = profile.rate;
  currentUtterance.pitch = profile.pitch;
  currentUtterance.volume = profile.volume;

  // Get available voices
  const voices = speechSynthesis.getVoices();

  let matchingVoices = [];

  if (isHindi) {
    // For Hindi voices, use more sophisticated matching
    matchingVoices = voices.filter((voice) => {
      const voiceLang = voice.lang.toLowerCase();
      if (!voiceLang.startsWith("hi")) return false;

      const voiceName = voice.name.toLowerCase();
      const patterns = hindiVoicePatterns[desiredGender];

      // Check if voice name contains any of our gender patterns
      return patterns.some((pattern) => voiceName.includes(pattern));
    });

    // If no exact matches found, try to find any Hindi voice and we'll adjust pitch/rate
    if (matchingVoices.length === 0) {
      matchingVoices = voices.filter((voice) =>
        voice.lang.toLowerCase().startsWith("hi")
      );
    }
  } else {
    // English voices (original logic)
    matchingVoices = voices.filter((voice) => {
      const voiceLang = voice.lang.toLowerCase();
      const isEnglish = voiceLang.startsWith("en");
      const voiceName = voice.name.toLowerCase();

      if (desiredGender === "female") {
        return (
          isEnglish &&
          (voiceName.includes("female") ||
            voiceName.includes("woman") ||
            voiceName.includes("zira") ||
            voiceName.includes("alice") ||
            voiceName.includes("samantha") ||
            voiceName.includes("karen") ||
            voiceName.includes("victoria") ||
            voiceName.includes("tessa"))
        );
      } else {
        return (
          isEnglish &&
          (voiceName.includes("male") ||
            voiceName.includes("man") ||
            voiceName.includes("david") ||
            voiceName.includes("mark") ||
            voiceName.includes("alex") ||
            voiceName.includes("daniel") ||
            voiceName.includes("michael") ||
            voiceName.includes("tom"))
        );
      }
    });
  }

  // Select the best available voice
  if (matchingVoices.length > 0) {
    currentUtterance.voice = matchingVoices[0];
    console.log(
      `Selected voice: ${matchingVoices[0].name} for ${selectedVoice}`
    );
  } else {
    // Fallback to any voice in the language
    const fallbackVoices = voices.filter((voice) =>
      voice.lang.toLowerCase().startsWith(isHindi ? "hi" : "en")
    );
    if (fallbackVoices.length > 0) {
      currentUtterance.voice = fallbackVoices[0];
      showStatus(
        ttsStatus,
        `Using available ${
          isHindi ? "Hindi" : "English"
        } voice with ${desiredGender} profile.`,
        "info"
      );
      console.log(
        `Fallback voice: ${fallbackVoices[0].name} for ${selectedVoice}`
      );
    } else {
      showStatus(
        ttsStatus,
        `No ${
          isHindi ? "Hindi" : "English"
        } voices found. Using system default.`,
        "warning"
      );
    }
  }

  currentUtterance.onstart = () => {
    const lang = isHindi ? "Hindi" : "English";
    showStatus(
      ttsStatus,
      `Speaking in ${lang} (${desiredGender} voice)...`,
      "info"
    );
    speakBtn.disabled = true;
  };

  currentUtterance.onend = () => {
    showStatus(ttsStatus, "Finished speaking.", "success");
    speakBtn.disabled = false;
  };

  currentUtterance.onerror = (event) => {
    showStatus(ttsStatus, "Error: " + event.error, "error");
    speakBtn.disabled = false;
  };

  speechSynthesis.speak(currentUtterance);
});

stopSpeakBtn.addEventListener("click", () => {
  speechSynthesis.cancel();
  speakBtn.disabled = false;
  showStatus(ttsStatus, "Speech stopped.", "info");
});

// Enhanced voice loading with better detection
speechSynthesis.onvoiceschanged = function () {
  const voices = speechSynthesis.getVoices();
  const hindiVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith("hi")
  );

  console.log("All available voices:", voices);
  console.log("Hindi voices found:", hindiVoices);

  if (hindiVoices.length > 0) {
    hindiVoices.forEach((voice, index) => {
      console.log(
        `Hindi Voice ${index + 1}:`,
        voice.name,
        voice.lang,
        voice.localService
      );
    });

    // Update UI to show Hindi voice availability
    const hindiOptions = document.querySelectorAll(
      '#ttsVoice option[value*="hindi"]'
    );
    hindiOptions.forEach((option) => {
      option.disabled = false;
    });
  } else {
    console.log(
      "No Hindi voices detected. Browser may use default voice for Hindi."
    );
    // Disable Hindi options if no voices available
    const hindiOptions = document.querySelectorAll(
      '#ttsVoice option[value*="hindi"]'
    );
    hindiOptions.forEach((option) => {
      option.disabled = true;
    });
  }
};

// Load voices initially
if (speechSynthesis.getVoices().length > 0) {
  speechSynthesis.onvoiceschanged();
}

// Speech to Text Functionality
let recognition = null;
let isRecording = false;
let fullTranscript = ""; // Store complete transcript

const startRecordBtn = document.getElementById("startRecordBtn");
const stopRecordBtn = document.getElementById("stopRecordBtn");
const resetTranscriptBtn = document.getElementById("resetTranscriptBtn");
const sttLanguage = document.getElementById("sttLanguage");
const transcription = document.getElementById("transcription");
const sttStatus = document.getElementById("sttStatus");

// Check if browser supports Speech Recognition
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onstart = () => {
    isRecording = true;
    startRecordBtn.disabled = true;
    stopRecordBtn.disabled = false;
    if (!fullTranscript) {
      transcription.innerHTML =
        '<span class="recording-indicator"></span>Listening...';
    }
    showStatus(sttStatus, "Recording started. Speak now!", "info");
  };

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let newFinalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        newFinalTranscript += transcript + " ";
      } else {
        interimTranscript += transcript;
      }
    }

    // Accumulate final transcript
    if (newFinalTranscript) {
      fullTranscript += newFinalTranscript;
    }

    // Display accumulated + interim
    transcription.innerHTML =
      fullTranscript +
      '<em style="color: #6c757d;">' +
      interimTranscript +
      "</em>";
  };

  recognition.onerror = (event) => {
    let errorMessage = "";
    switch (event.error) {
      case "not-allowed":
        errorMessage =
          "Microphone access denied. Please allow microphone access in your browser settings and reload the page.";
        break;
      case "no-speech":
        errorMessage = "No speech detected. Please try again.";
        break;
      case "network":
        errorMessage =
          "Network error occurred. Please check your internet connection.";
        break;
      default:
        errorMessage = "Error: " + event.error;
    }
    showStatus(sttStatus, errorMessage, "error");
    isRecording = false;
    startRecordBtn.disabled = false;
    stopRecordBtn.disabled = true;
  };

  recognition.onend = () => {
    if (isRecording) {
      showStatus(sttStatus, "Recording stopped.", "success");
    }
    isRecording = false;
    startRecordBtn.disabled = false;
    stopRecordBtn.disabled = true;
  };

  startRecordBtn.addEventListener("click", async () => {
    // Request microphone permission first
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      recognition.lang = "en-US";
      recognition.start();
    } catch (err) {
      showStatus(
        sttStatus,
        "Microphone access denied. Please allow microphone access in your browser settings.",
        "error"
      );
      console.error("Microphone permission error:", err);
    }
  });

  resetTranscriptBtn.addEventListener("click", () => {
    fullTranscript = "";
    transcription.textContent =
      'Click "Start Recording" and speak to see the transcribed text here.';
    showStatus(sttStatus, "Transcript cleared.", "success");
  });

  stopRecordBtn.addEventListener("click", () => {
    recognition.stop();
    isRecording = false;
  });

  // Copy Text functionality
  const copyTextBtn = document.getElementById("copyTextBtn");
  copyTextBtn.addEventListener("click", async () => {
    const textToCopy =
      fullTranscript.trim() || transcription.textContent.trim();

    if (
      !textToCopy ||
      textToCopy ===
        'Click "Start Recording" and speak to see the transcribed text here.'
    ) {
      showStatus(
        sttStatus,
        "No text to copy. Please record some speech first.",
        "error"
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
      showStatus(sttStatus, "Text copied to clipboard!", "success");
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = textToCopy;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        showStatus(sttStatus, "Text copied to clipboard!", "success");
      } catch (e) {
        showStatus(
          sttStatus,
          "Failed to copy text. Please try again.",
          "error"
        );
      }
      document.body.removeChild(textArea);
    }
  });

  // Download txt functionality
  const downloadTxtBtn = document.getElementById("downloadTxtBtn");
  downloadTxtBtn.addEventListener("click", () => {
    const textToDownload =
      fullTranscript.trim() || transcription.textContent.trim();

    if (
      !textToDownload ||
      textToDownload ===
        'Click "Start Recording" and speak to see the transcribed text here.'
    ) {
      showStatus(
        sttStatus,
        "No text to download. Please record some speech first.",
        "error"
      );
      return;
    }

    // Create a blob with the text content
    const blob = new Blob([textToDownload], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    // Create a temporary link and trigger download
    const link = document.createElement("a");
    link.href = url;
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, -5);
    link.download = `transcription_${timestamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the URL object
    URL.revokeObjectURL(url);

    showStatus(sttStatus, "Text file downloaded successfully!", "success");
  });
} else {
  // Browser doesn't support Speech Recognition
  startRecordBtn.disabled = true;
  showStatus(
    sttStatus,
    "Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.",
    "error"
  );
  sttStatus.classList.add("show");
}

// Initialize the current year in footer
document.getElementById("year").textContent = new Date().getFullYear();
