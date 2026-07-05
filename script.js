/**
 * User Profile Card Generator — Frontend Logic
 * Client-side validation, POST to Flask backend, dynamic card rendering.
 */

(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Config
  // ---------------------------------------------------------------------------
  const API_URL = "http://localhost:5000/generate-profile";
  const MAX_BIO = 300;
  const URL_PATTERN = /^https?:\/\/.+\..+/i;

  // ---------------------------------------------------------------------------
  // DOM references
  // ---------------------------------------------------------------------------
  const form        = document.getElementById("profileForm");
  const nameInput   = document.getElementById("nameInput");
  const bioInput    = document.getElementById("bioInput");
  const imageInput  = document.getElementById("imageInput");

  const nameError   = document.getElementById("nameError");
  const bioError    = document.getElementById("bioError");
  const imageError  = document.getElementById("imageError");

  const bioCounter  = document.getElementById("bioCounter");
  const submitBtn   = document.getElementById("submitBtn");
  const btnText     = document.getElementById("btnText");
  const errorBanner = document.getElementById("errorBanner");

  const profileSection = document.getElementById("profileSection");
  const profileAvatar  = document.getElementById("profileAvatar");
  const profileAvatarFallback = document.getElementById("profileAvatarFallback");
  const profileName    = document.getElementById("profileName");
  const profileBio     = document.getElementById("profileBio");
  const newProfileBtn  = document.getElementById("newProfileBtn");

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /** Show a field-level error. */
  function showFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.add("field__error--visible");
    inputEl.classList.add(
      inputEl.tagName === "TEXTAREA"
        ? "field__textarea--invalid"
        : "field__input--invalid"
    );
    inputEl.closest(".field").classList.add("shake");
    inputEl.addEventListener(
      "animationend",
      () => inputEl.closest(".field").classList.remove("shake"),
      { once: true }
    );
  }

  /** Clear a field-level error. */
  function clearFieldError(inputEl, errorEl) {
    errorEl.textContent = "";
    errorEl.classList.remove("field__error--visible");
    inputEl.classList.remove("field__input--invalid", "field__textarea--invalid");
  }

  /** Clear ALL field errors. */
  function clearAllErrors() {
    clearFieldError(nameInput, nameError);
    clearFieldError(bioInput, bioError);
    clearFieldError(imageInput, imageError);
    hideErrorBanner();
  }

  /** Show the global error banner. */
  function showErrorBanner(message) {
    errorBanner.textContent = message;
    errorBanner.classList.add("error-banner--visible");
  }

  /** Hide the global error banner. */
  function hideErrorBanner() {
    errorBanner.textContent = "";
    errorBanner.classList.remove("error-banner--visible");
  }

  /** Toggle loading state on the submit button. */
  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("btn-submit--loading", isLoading);
    btnText.textContent = isLoading ? "Generating…" : "Generate Profile";
  }

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  function validate() {
    let valid = true;
    clearAllErrors();

    // Name
    const name = nameInput.value.trim();
    if (!name) {
      showFieldError(nameInput, nameError, "Name is required.");
      valid = false;
    }

    // Bio
    const bio = bioInput.value.trim();
    if (!bio) {
      showFieldError(bioInput, bioError, "Bio is required.");
      valid = false;
    } else if (bio.length > MAX_BIO) {
      showFieldError(bioInput, bioError, `Bio must not exceed ${MAX_BIO} characters.`);
      valid = false;
    }

    // Image URL (Optional)
    const url = imageInput.value.trim();
    if (url && !URL_PATTERN.test(url)) {
      showFieldError(imageInput, imageError, "Please enter a valid URL (https://…).");
      valid = false;
    }

    return valid;
  }

  // ---------------------------------------------------------------------------
  // Bio character counter
  // ---------------------------------------------------------------------------

  bioInput.addEventListener("input", () => {
    const len = bioInput.value.length;
    bioCounter.textContent = `${len} / ${MAX_BIO}`;

    bioCounter.classList.remove("field__meta--warn", "field__meta--over");
    if (len > MAX_BIO) {
      bioCounter.classList.add("field__meta--over");
    } else if (len >= MAX_BIO * 0.85) {
      bioCounter.classList.add("field__meta--warn");
    }
  });

  // Clear individual field errors on input
  nameInput.addEventListener("input", () => clearFieldError(nameInput, nameError));
  bioInput.addEventListener("input", () => clearFieldError(bioInput, bioError));
  imageInput.addEventListener("input", () => clearFieldError(imageInput, imageError));

  // ---------------------------------------------------------------------------
  // Form submission
  // ---------------------------------------------------------------------------

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    hideErrorBanner();

    const payload = {
      name: nameInput.value.trim(),
      bio: bioInput.value.trim(),
      image_url: imageInput.value.trim(),
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        showErrorBanner(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      // Render the profile card
      renderProfileCard(data);
    } catch (err) {
      // Network error or backend unavailable
      showErrorBanner(
        "Unable to reach the server. Please make sure the backend is running on localhost:5000."
      );
    } finally {
      setLoading(false);
    }
  });

  // ---------------------------------------------------------------------------
  // Render Profile Card
  // ---------------------------------------------------------------------------

  /** Helper to get initials from name */
  function getInitials(name) {
    if (!name) return "";
    // Decode basic HTML entities to avoid displaying them in the initials
    const txt = document.createElement("textarea");
    txt.innerHTML = name;
    const decodedName = txt.value.trim();
    const parts = decodedName.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function renderProfileCard({ name, bio, image_url }) {
    // Note: name and bio are HTML-escaped by the backend, so we safely use innerHTML to display them
    profileName.innerHTML = name;
    profileBio.innerHTML = bio;

    const initials = getInitials(name);
    profileAvatarFallback.textContent = initials;

    function showFallback() {
      profileAvatar.classList.add("profile-card__avatar--hidden");
      profileAvatarFallback.classList.remove("profile-card__avatar-fallback--hidden");
    }

    function showImage() {
      profileAvatar.classList.remove("profile-card__avatar--hidden");
      profileAvatarFallback.classList.add("profile-card__avatar-fallback--hidden");
    }

    if (image_url) {
      profileAvatar.src = image_url;
      profileAvatar.alt = `${profileName.textContent}'s profile photo`;
      
      // Wait for image to load successfully
      profileAvatar.onload = () => showImage();
      profileAvatar.onerror = () => {
        profileAvatar.src = "";
        showFallback();
      };
    } else {
      profileAvatar.src = "";
      showFallback();
    }

    // Reveal the card with animation (re-trigger by toggling class)
    profileSection.classList.remove("profile-section--visible");
    // Force reflow so the animation replays
    void profileSection.offsetWidth;
    profileSection.classList.add("profile-section--visible");

    // Smooth scroll to the card
    profileSection.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // ---------------------------------------------------------------------------
  // Reset Form for New Profile
  // ---------------------------------------------------------------------------
  newProfileBtn.addEventListener("click", () => {
    // Reset fields
    form.reset();

    // Reset character counter
    bioCounter.textContent = `0 / ${MAX_BIO}`;
    bioCounter.classList.remove("field__meta--warn", "field__meta--over");

    // Clear validation highlights
    clearAllErrors();

    // Hide generated profile card
    profileSection.classList.remove("profile-section--visible");

    // Smooth scroll back to form inputs
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
