  const app = document.getElementById("app");
  const supportedWeddingThemes = [
    "dark-luxury",
    "chinese-luxury",
    "ivory-gold"
  ];

  function applyWeddingTheme() {
    const requestedTheme = wedding?.theme || "dark-luxury";

    const activeTheme = supportedWeddingThemes.includes(requestedTheme)
      ? requestedTheme
      : "dark-luxury";

    document.documentElement.dataset.weddingTheme = activeTheme;
  }

  applyWeddingTheme();



  /* =========================================
   INVITATION ENVELOPE ASSETS
========================================= */

const invitationEnvelopeAssets = [
  "images/envelope/envelope_closed.png",
  "images/envelope/envelope_open.png",
  "images/envelope/card_peek.png",
  "images/envelope/card_half.png",
  "images/envelope/card_full.png"
];

function preloadInvitationEnvelopeAssets() {
  invitationEnvelopeAssets.forEach((src) => {
    const image = new Image();
    image.src = src;
  });
}

preloadInvitationEnvelopeAssets();

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, character => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];
    });
  }

  // The guest name is trusted only after the private invitation API
  // validates the secret token. Never read a display name from the URL.
  const INVITATION_VERIFY_API_URL = "https://script.google.com/macros/s/AKfycbw5-zt0UUQL_g0mzb5p6Bblr4vlx57PJegfm4FJucrtLkhHpzhWsDIih3_iWccewB6GZw/exec";
  const INVITATION_VERIFY_CALLBACK = "window.weddingInvitationVerifyCallback";
  let verifiedInvitedGuestName = "";
  let verifiedInvitationToken = "";

  function getInvitedGuestNameRaw() {
    return verifiedInvitedGuestName;
  }

  function getInvitedGuestName() {
    const guestName = getInvitedGuestNameRaw();
    return guestName ? escapeHtml(guestName) : "";
  }

  function showInvitationGateMessage(title, message, isError = false) {
    const musicButton = document.getElementById("musicToggle");
    if (musicButton) musicButton.style.display = "none";

    app.innerHTML = `
      <section class="scene invitation-access-scene">
        <div class="invitation-access-card">
          <span class="invitation-access-kicker">ALBERT &amp; NOVIA</span>
          <div class="invitation-access-mark" aria-hidden="true">${isError ? "囍" : "✦"}</div>
          <h1>${title}</h1>
          <p>${message}</p>
          ${isError ? '<p class="invitation-access-contact">Please check the link you received or contact Albert &amp; Novia for assistance.</p>' : ""}
        </div>
      </section>
    `;
  }

  function verifyInvitationToken(token) {
    return new Promise((resolve) => {
      let settled = false;
      const script = document.createElement("script");
      const timeout = window.setTimeout(() => {
        finish({ valid: false, unavailable: true });
      }, 12000);

      function finish(result) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        script.remove();
        try {
          delete window.weddingInvitationVerifyCallback;
        } catch (_) {
          window.weddingInvitationVerifyCallback = undefined;
        }
        resolve(result || { valid: false });
      }

      window.weddingInvitationVerifyCallback = (result) => finish(result);
      script.onerror = () => finish({ valid: false, unavailable: true });

      const endpoint = new URL(INVITATION_VERIFY_API_URL);
      endpoint.searchParams.set("action", "verify");
      endpoint.searchParams.set("token", token);
      endpoint.searchParams.set("callback", INVITATION_VERIFY_CALLBACK);
      endpoint.searchParams.set("_", String(Date.now()));
      script.src = endpoint.toString();
      document.head.appendChild(script);
    });
  }

  async function startInvitationGate() {
    showInvitationGateMessage(
      "Checking Your Invitation",
      "Please wait while we verify your personal invitation link."
    );

    const params = new URLSearchParams(window.location.search);
    const token = String(params.get("invite") || "").trim();

    if (!token || !/^[A-Za-z0-9_-]{22}$/.test(token)) {
      showInvitationGateMessage(
        "Invitation Not Found",
        "We're sorry, but this invitation link could not be found or is no longer valid.",
        true
      );
      return;
    }

    if (
      !INVITATION_VERIFY_API_URL ||
      INVITATION_VERIFY_API_URL.includes("PASTE_YOUR_GUEST_INVITATION")
    ) {
      showInvitationGateMessage(
        "Invitation Verification Is Being Set Up",
        "This private invitation link is not ready yet. Please try again later.",
        true
      );
      return;
    }

    try {
      const result = await verifyInvitationToken(token);
      const guestName = String(result && result.guestName || "")
        .replace(/[\x00-\x1F\x7F]/g, "")
        .trim()
        .slice(0, 80);

      if (!result || result.valid !== true || !guestName) {
        showInvitationGateMessage(
          "Invitation Not Found",
          "We're sorry, but this invitation link could not be found or is no longer valid.",
          true
        );
        return;
      }

      verifiedInvitedGuestName = guestName;
      verifiedInvitationToken = token;
      renderScene(currentScene);
    } catch (error) {
      console.error("Invitation verification failed:", error);
      showInvitationGateMessage(
        "We Couldn't Verify This Invitation",
        "Please check your internet connection and try opening your invitation link again.",
        true
      );
    }
  }

  let currentScene = "arrival";
  let parallaxStarted = false;

  function renderScene(sceneName) {
    const scene = scenes[sceneName];

    app.classList.add("fade-out");

    setTimeout(() => {
  if (scene.type === "weddingHero") {
    renderWeddingHeroScene(scene);
  } else if (scene.type === "box") {
    renderMemoryBoxScene(scene);
  } else if (scene.type === "photo") {
    renderPhotoScene(scene);
  } else {
    renderTextScene(scene);
  }
      app.classList.remove("fade-out");
    }, 450);
  }

  function renderTextScene(scene) {
    app.innerHTML = `
      <section class="scene">
        <div class="scene-content">
          <p class="small-text">${scene.smallText}</p>
          <h1>${scene.title}</h1>
          <p class="intro-text">${scene.body}</p>

          ${
            scene.button
              ? `<button id="nextBtn">${scene.button}</button>`
              : ""
          }
        </div>
      </section>
    `;

    const nextBtn = document.getElementById("nextBtn");

    if (nextBtn && scene.next) {
      nextBtn.addEventListener("click", () => {
        renderScene(scene.next);
      });
    }
  }

  function renderWeddingHeroScene(scene) {
    const invitedGuestName = getInvitedGuestName();

    app.innerHTML = `
      <section class="scene wedding-hero-scene wedding-photo-cover">
        <div class="wedding-cover-photo" aria-hidden="true">
          <picture>
            <source
              media="(max-width: 760px)"
              srcset="images/cover/wedding-cover-mobile.webp"
              type="image/webp"
            >
            <img
              src="images/cover/wedding-cover-desktop.webp"
              alt=""
              fetchpriority="high"
              decoding="async"
            >
          </picture>
        </div>

        <div class="wedding-cover-panel">
          <div class="wedding-hero">
            ${invitedGuestName
              ? `
                <div class="wedding-guest-introduction">
                  <span>Dear</span>
                  <strong>${invitedGuestName},</strong>
                </div>
              `
              : ""}

            <div class="wedding-names" aria-label="${scene.groomName} and ${scene.brideName}">
              <span class="wedding-name wedding-name-groom">${scene.groomName}</span>
              <span class="wedding-ampersand" aria-hidden="true">&amp;</span>
              <span class="wedding-name wedding-name-bride">${scene.brideName}</span>
            </div>

            <div class="wedding-hero-divider" aria-hidden="true"></div>

            <div class="wedding-invitation-copy">
              <p class="wedding-family-text">${scene.familyText}</p>
              <p class="wedding-invitation-text">${scene.invitationText}</p>
              <p class="wedding-future-text">${scene.futureText}</p>
            </div>

            <button
              class="wedding-open-button"
              id="weddingOpenBtn"
              type="button"
            >
              ${scene.button}
            </button>
          </div>
        </div>
      </section>
    `;

    const openButton = document.getElementById("weddingOpenBtn");

    if (!openButton || !scene.next) return;

    openButton.addEventListener("click", () => {
      openButton.disabled = true;
      openButton.classList.add("is-opening");

      unlockExtraAudio();
      startBackgroundMusic();

      setTimeout(() => {
        renderScene(scene.next);
      }, 900);
    });
  }

  function renderMemoryBoxScene(scene) {
    app.innerHTML = `
      <section class="scene memory-box-scene">
        <div class="scene-content memory-box-scene-content">
        <p class="small-text">${scene.smallText}</p>

        <div
          class="invitation-couple-names"
          aria-label="${wedding.couple.groomFirstName} and ${wedding.couple.brideFirstName}"
        >
          <span class="invitation-couple-name">
            ${wedding.couple.groomFirstName}
          </span>

          <span class="invitation-couple-ampersand" aria-hidden="true">
            &amp;
          </span>

          <span class="invitation-couple-name">
            ${wedding.couple.brideFirstName}
          </span>
        </div>

        <p class="intro-text">${scene.body}</p>
          <button
            class="invitation-envelope-stage"
            id="invitationEnvelopeBtn"
            type="button"
            aria-label="Open wedding invitation"
          >
            <img
              class="invitation-envelope-frame envelope-frame-closed is-visible"
              src="images/envelope/envelope_closed.png"
              alt=""
              aria-hidden="true"
              draggable="false"
            >

            <img
              class="invitation-envelope-frame envelope-frame-open"
              src="images/envelope/envelope_open.png"
              alt=""
              aria-hidden="true"
              draggable="false"
            >

            <img
              class="invitation-envelope-frame envelope-frame-peek"
              src="images/envelope/card_peek.png"
              alt=""
              aria-hidden="true"
              draggable="false"
            >

            <img
              class="invitation-envelope-frame envelope-frame-half"
              src="images/envelope/card_half.png"
              alt=""
              aria-hidden="true"
              draggable="false"
            >

            <img
              class="invitation-envelope-frame envelope-frame-full"
              src="images/envelope/card_full.png"
              alt=""
              aria-hidden="true"
              draggable="false"
            >

            <span
              class="invitation-envelope-resting-glow"
              aria-hidden="true"
            ></span>
          </button>
        </div>

        <div
          class="invitation-reveal"
          id="invitationReveal"
          aria-hidden="true"
        >
          <div class="invitation-reveal-glow"></div>

          <div class="invitation-paper">
            <div class="invitation-paper-mark">囍</div>

            <div class="invitation-paper-ornament">
              <span></span>
              <i>✦</i>
              <span></span>
            </div>
          </div>

          <div class="invitation-reveal-wash"></div>
        </div>
      </section>
    `;

    const envelopeButton =
      document.getElementById("invitationEnvelopeBtn");

    const invitationReveal =
      document.getElementById("invitationReveal");

    const sceneContent =
      document.querySelector(".memory-box-scene-content");

    if (!envelopeButton || !invitationReveal) return;

    const frames = {
      closed: envelopeButton.querySelector(
        ".envelope-frame-closed"
      ),
      open: envelopeButton.querySelector(
        ".envelope-frame-open"
      ),
      peek: envelopeButton.querySelector(
        ".envelope-frame-peek"
      ),
      half: envelopeButton.querySelector(
        ".envelope-frame-half"
      ),
      full: envelopeButton.querySelector(
        ".envelope-frame-full"
      )
    };

    let isOpening = false;
    const timers = [];

    function schedule(callback, delay) {
      const timer = window.setTimeout(callback, delay);
      timers.push(timer);
    }

    function showOnlyFrame(frameName) {
      Object.entries(frames).forEach(([name, frame]) => {
        if (!frame) return;

        frame.classList.toggle(
          "is-visible",
          name === frameName
        );
      });

      envelopeButton.dataset.envelopeFrame = frameName;
    }

    envelopeButton.addEventListener("click", () => {
      if (isOpening) return;

      isOpening = true;

      envelopeButton.disabled = true;
      envelopeButton.classList.add("is-opening");

      document.body.classList.add(
        "invitation-transition-active"
      );

      unlockExtraAudio();
      startBackgroundMusic();

      /*
        Frame sequence:
        closed → open → peek → half → full
      */

      schedule(() => {
        showOnlyFrame("open");
        envelopeButton.classList.add("has-opened");
      }, 575);

      schedule(() => {
        showOnlyFrame("peek");
      }, 920);

      schedule(() => {
        showOnlyFrame("half");
      }, 1280);

      schedule(() => {
        showOnlyFrame("full");
        envelopeButton.classList.add("card-is-full");
      }, 1580);

      schedule(() => {
        sceneContent?.classList.add("is-opening");
        envelopeButton.classList.add("is-transitioning");
      }, 1720);

      schedule(() => {
        invitationReveal.classList.add("is-active");
        invitationReveal.setAttribute(
          "aria-hidden",
          "false"
        );
      }, 1850);
      schedule(() => {
        renderStory();

        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant"
        });

        document.body.classList.remove(
          "invitation-transition-active"
        );

        timers.forEach((timer) => {
          window.clearTimeout(timer);
        });
      }, 3800);
    });
  }

  function renderPhotoScene(scene) {
    app.innerHTML = `
      <section class="scene photo-scene">
        <div class="photo-card">
          <div class="photo-placeholder">
            ${scene.image ? `<img src="${scene.image}" alt="${scene.title}">` : "Photo coming soon"}
          </div>

          <div class="photo-text">
            <p class="small-text">${scene.smallText}</p>
            <h1>${scene.title}</h1>
            <p class="intro-text">${scene.body}</p>

            ${
              scene.button
                ? `<button id="nextBtn">${scene.button}</button>`
                : ""
            }
          </div>
        </div>
      </section>
    `;

    const nextBtn = document.getElementById("nextBtn");

    if (nextBtn && scene.next) {
      nextBtn.addEventListener("click", () => {
        renderScene(scene.next);
      });
    }
  }

  function renderStory() {

    app.innerHTML = "";

  const storyOrder = [
    "chapterIntro",
    "coupleProfiles",
    "weddingDetails",
    "ourJourney",
    "guestDetails",
    "weddingWishes",
    "futurePromise",
    "closingInvitation"
  ];
    storyOrder.forEach(sceneName => {

      const scene = scenes[sceneName];

      const section = document.createElement("section");

      section.className = "story-section reveal";
      section.dataset.scene = sceneName;
    if (scene.type === "formalInvitation") {

      const invitedGuestName = getInvitedGuestName();

      section.innerHTML = `
        <div class="formal-invitation-card">
          ${invitedGuestName ? `
            <div class="formal-invitation-guest-greeting reveal-child delay-1">
              <span>Dear</span>
              <strong>${invitedGuestName},</strong>
            </div>
          ` : ""}

          <p class="formal-invitation-family reveal-child delay-1">
            ${scene.smallText}
          </p>

          <div class="formal-invitation-composition reveal-child delay-2">
            <div class="formal-invitation-person">
              <h2 class="formal-invitation-name">${scene.groomName}</h2>
              <p class="formal-invitation-parent-label">SON OF</p>
              <p class="formal-invitation-parents">${scene.groomParents}</p>
            </div>

            <div class="formal-invitation-ampersand" aria-hidden="true">&amp;</div>

            <div class="formal-invitation-person">
              <h2 class="formal-invitation-name">${scene.brideName}</h2>
              <p class="formal-invitation-parent-label">DAUGHTER OF</p>
              <p class="formal-invitation-parents">${scene.brideParents}</p>
            </div>
          </div>

          <div class="formal-invitation-lower reveal-child delay-3">
            <p class="formal-invitation-request">
              ${scene.invitationLine}
            </p>
            <p class="formal-invitation-celebration">
              ${scene.celebrationLine}
            </p>
          </div>
        </div>
      `;

    } else if (scene.type === "coupleProfiles") {

      section.innerHTML = `
        <div class="couple-profiles-card">
          <p class="small-text reveal-child delay-1">
            ${scene.smallText}
          </p>

          <h1 class="reveal-child delay-2">
            ${scene.title}
          </h1>

          <p class="couple-profiles-intro reveal-child delay-3">
            ${scene.intro}
          </p>

          <div class="couple-profile-grid">
            ${scene.profiles.map((profile, index) => `
              <article class="couple-profile reveal">
                <div
                  class="couple-profile-portrait is-missing"
                  data-initial="${profile.initial}"
                >
                  <span class="couple-profile-placeholder" aria-hidden="true">
                    ${profile.initial}
                  </span>
                  <div class="couple-profile-photo-window">
                    <img
                      src="${profile.image}"
                      alt="Portrait of ${profile.fullName}"
                      style="--portrait-move-x: ${profile.moveX ?? 0}%; --portrait-move-y: ${profile.moveY ?? 0}%; --portrait-zoom: ${profile.zoom ?? 1}"
                      loading="eager"
                      fetchpriority="${index === 0 ? "high" : "auto"}"
                      decoding="async"
                    >
                  </div>
                </div>

                <p class="couple-profile-display-name">
                  ${profile.displayName}
                </p>

                <h2 class="couple-profile-full-name">
                  ${profile.fullName}
                </h2>

                <p class="couple-profile-relationship">
                  ${profile.relationship}
                </p>

                <p class="couple-profile-parents">
                  ${profile.parents}
                </p>
              </article>
            `).join("")}
          </div>
        </div>
      `;

    } else if (scene.type === "weddingDetails") {

      const ceremony = scene.ceremony;
      const reception = scene.reception;
      const isConcept = wedding.projectStatus === "concept";

      function renderWeddingEvent(event) {
        if (isConcept) {
          return `
            <article class="wedding-event-card wedding-event-card-concept reveal">

              <p class="wedding-event-label">
                ${event.label}
              </p>

              <div class="wedding-event-concept-symbol" aria-hidden="true">
                ✦
              </div>

              <h2 class="wedding-event-concept-title">
                Details to Follow
              </h2>

              <p class="wedding-event-concept-copy">
                The date, time and venue will be announced
                when everything is ready.
              </p>

            </article>
          `;
        }

        return `
          <article class="wedding-event-card reveal">

            <p class="wedding-event-label">
              ${event.label}
            </p>

            <h2>${event.day}</h2>

            <p class="wedding-event-date">
              ${event.date}
            </p>

            <div class="wedding-event-divider"></div>

            <p class="wedding-event-time">
              ${event.time}
            </p>

            <p class="wedding-event-venue">
              ${event.venueName}
            </p>

            <p class="wedding-event-address">
              ${event.venueAddress}
            </p>

            ${
              event.mapsLink
                ? `
                  <a
                    class="wedding-maps-button"
                    href="${event.mapsLink}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Maps
                  </a>
                `
                : ""
            }

          </article>
        `;
      }

      section.innerHTML = `
        <div class="wedding-details-card">

          <p class="small-text reveal-child delay-1">
            ${scene.smallText}
          </p>

          <h1 class="reveal-child delay-2">
            ${scene.title}
          </h1>

          <p class="wedding-details-notice reveal-child delay-3">
            ${scene.notice}
          </p>
   
          <div class="wedding-countdown reveal-child delay-3">
            <p class="countdown-eyebrow">
              COUNTING DOWN TO FOREVER
            </p>

            <div class="countdown-grid" id="weddingCountdown">
              <div class="countdown-unit">
                <strong id="countdownDays">00</strong>
                <span>DAYS</span>
              </div>

              <div class="countdown-unit">
                <strong id="countdownHours">00</strong>
                <span>HOURS</span>
              </div>

              <div class="countdown-unit">
                <strong id="countdownMinutes">00</strong>
                <span>MINUTES</span>
              </div>

              <div class="countdown-unit">
                <strong id="countdownSeconds">00</strong>
                <span>SECONDS</span>
              </div>
            </div>
          </div>

          ${!isConcept ? `
            <div class="add-to-calendar-wrap reveal-child delay-3">
              <button
                class="add-to-calendar-button"
                id="addWeddingToCalendar"
                type="button"
                aria-label="Add Albert and Novia's wedding reception to your calendar"
              >
                <svg class="add-to-calendar-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="5.5" width="17" height="16" rx="2.5"></rect>
                  <path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17M8 14h2M14 14h2M8 17.5h2"></path>
                </svg>
                <span>ADD TO CALENDAR</span>
              </button>
              <p class="add-to-calendar-note">
                Open Google Calendar to save the date.
              </p>
            </div>
          ` : ""}

          <div class="wedding-event-grid">
            ${renderWeddingEvent(ceremony)}
            ${renderWeddingEvent(reception)}
          </div>

        </div>
      `;
        } else if (scene.type === "guestDetails") {

      const invitedGuestName = getInvitedGuestName();
      const invitedGuestNameRaw = getInvitedGuestNameRaw();
      const escapedGiftGuestName = invitedGuestNameRaw ? escapeHtml(invitedGuestNameRaw) : "";

      const hasRsvpLink =
        scene.rsvp.formLink ||
        scene.rsvp.acceptLink ||
        scene.rsvp.declineLink ||
        scene.rsvp.whatsappNumber;

      const whatsappHref = scene.rsvp.whatsappNumber
        ? `https://wa.me/${scene.rsvp.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
            scene.rsvp.whatsappMessage
          )}`
        : "";

      section.innerHTML = `
        <div class="guest-details-card">

          <p class="small-text reveal-child delay-1">
            ${scene.smallText}
          </p>

          <h1 class="reveal-child delay-2">
            ${scene.title}
          </h1>

          ${
            invitedGuestName
              ? `
                <p class="guest-details-personal reveal-child delay-3">
                  Dear ${invitedGuestName},
                </p>
              `
              : ""
          }

          <div class="guest-detail-grid">

            <article class="guest-detail-panel reveal">
              <div class="guest-detail-symbol" aria-hidden="true">
                ◇
              </div>

              <p class="guest-detail-label">
                ${scene.dressCode.title}
              </p>

              ${
                scene.isConcept
                  ? `
                    <h2>Details to Follow</h2>

                    <p>
                      ${scene.dressCode.note}
                    </p>
                  `
                  : `
                    <h2>${scene.dressCode.description}</h2>

                    ${
                      scene.dressCode.note
                        ? `<p>${scene.dressCode.note}</p>`
                        : ""
                    }
                  `
              }
            </article>

            <article class="guest-detail-panel reveal">
              <div class="guest-detail-symbol" aria-hidden="true">
                ✦
              </div>

              <p class="guest-detail-label">
                RSVP
              </p>

              ${
                scene.isConcept
                  ? `
                    <h2>Opening Later</h2>

                    <p>
                      RSVP will become available once our wedding date and venue have been confirmed.
                    </p>
                  `
                  : `
                    <h2>Will You Join Us?</h2>

                    ${
                      scene.rsvp.deadline
                        ? `
                          <p class="guest-rsvp-deadline">
                            Kindly respond by ${scene.rsvp.deadline}.
                          </p>
                        `
                        : ""
                    }

                    <form class="wedding-rsvp-form" id="weddingRsvpForm" action="${scene.rsvp.scriptUrl}" method="POST" target="weddingRsvpFrame">
                      <input type="hidden" name="invitationToken" value="${verifiedInvitationToken}">
                      <label for="rsvpGuestName">Your name</label>
                      <input id="rsvpGuestName" name="guestName" type="text" maxlength="100" required autocomplete="name" value="${invitedGuestName}" placeholder="Enter your name" readonly aria-readonly="true">

                      <label for="rsvpMobileNumber">Mobile phone number</label>
                      <input id="rsvpMobileNumber" name="mobileNumber" type="tel" maxlength="25" required autocomplete="tel" placeholder="e.g. 081234567890" pattern="[0-9+()\-\s]{7,25}">

                      <label for="rsvpAttendance">Will you attend?</label>
                      <select id="rsvpAttendance" name="attendance" required>
                        <option value="" disabled selected>Please select</option>
                        <option value="Attending">Joyfully accept</option>
                        <option value="Unable to Attend">Regretfully decline</option>
                      </select>

                      <div class="rsvp-honeypot" aria-hidden="true">
                        <label for="rsvpWebsite">Leave this field empty</label>
                        <input id="rsvpWebsite" name="website" type="text" tabindex="-1" autocomplete="off">
                      </div>

                      <button class="guest-action-button rsvp-submit-button" type="submit">Submit RSVP</button>
                      <p class="rsvp-form-status" id="rsvpFormStatus" role="status" aria-live="polite"></p>
                    </form>
                    <iframe name="weddingRsvpFrame" id="weddingRsvpFrame" title="RSVP submission" class="rsvp-hidden-frame"></iframe>
                  `
              }
            </article>

          </div>

          ${
            !scene.isConcept && scene.gift.enabled
              ? `
                <article class="wedding-gift-panel reveal">

                  <p class="guest-detail-label">
                    Wedding Gift
                  </p>

                  <h2>Your Presence Is Our Gift</h2>

                  <p class="wedding-gift-introduction">
                    ${scene.gift.introduction}
                  </p>

                  ${
                    scene.gift.bankName &&
                    scene.gift.accountName &&
                    scene.gift.accountNumber
                      ? `
                        <div class="wedding-bank-details">
                          <span>${scene.gift.bankName}</span>

                          <strong>${scene.gift.accountNumber}</strong>

                          <p>${scene.gift.accountName}</p>

                          <button
                            class="guest-action-button"
                            type="button"
                            data-copy-account="${scene.gift.accountNumber}"
                          >
                            Copy Account Number
                          </button>
                        </div>
                      `
                      : ""
                  }

                  ${
                    scene.gift.qrisImage
                      ? `
                        <div class="wedding-qris">
                          <img
                            src="${scene.gift.qrisImage}"
                            alt="Wedding gift QRIS"
                          >
                        </div>
                      `
                      : ""
                  }

                  <div class="gift-confirmation-panel">
                    <p class="guest-detail-label">Gift Confirmation</p>
                    <h3>Have You Sent a Gift?</h3>
                    <p class="gift-confirmation-intro">If you have sent us a gift, kindly let us know so we can keep track and thank you personally.</p>
                    <form class="gift-confirmation-form" id="giftConfirmationForm" method="POST" target="giftConfirmationFrame">
                      <input type="hidden" name="invitationToken" value="${verifiedInvitationToken}">
                      <label for="giftConfirmationName">Name</label>
                      <input id="giftConfirmationName" name="guestName" type="text" maxlength="80" required autocomplete="name" value="${escapedGiftGuestName}" placeholder="Your name" readonly aria-readonly="true">
                      <fieldset class="gift-type-options">
                        <legend>Gift Type</legend>
                        <label class="gift-radio-option"><input type="radio" name="giftType" value="Bank transfer" checked><span>Bank transfer</span></label>
                        <label class="gift-radio-option"><input type="radio" name="giftType" value="Physical gift"><span>Physical gift / delivery</span></label>
                      </fieldset>
                      <div class="gift-amount-field" id="giftAmountField">
                        <label for="giftConfirmationAmount">Amount (IDR)</label>
                        <input id="giftConfirmationAmount" name="amount" type="number" min="1" max="1000000000" step="1" inputmode="numeric" placeholder="e.g. 500000" required>
                      </div>
                      <div class="gift-delivery-field" id="giftDeliveryField" hidden>
                        <label for="giftConfirmationDelivery">Shipment / delivery details (optional)</label>
                        <input id="giftConfirmationDelivery" name="deliveryDetails" type="text" maxlength="180" placeholder="Courier or tracking details">
                      </div>
                      <div class="gift-confirmation-honeypot" aria-hidden="true"><label for="giftConfirmationWebsite">Leave this field empty</label><input id="giftConfirmationWebsite" name="website" type="text" tabindex="-1" autocomplete="off"></div>
                      <input type="hidden" name="action" value="gift">
                      <button class="guest-action-button gift-confirmation-submit" type="submit">Submit Confirmation</button>
                      <p class="gift-confirmation-status" id="giftConfirmationStatus" role="status" aria-live="polite">Your confirmation will be sent privately to us.</p>
                    </form>
                    <iframe name="giftConfirmationFrame" id="giftConfirmationFrame" title="Gift confirmation submission" class="rsvp-hidden-frame"></iframe>
                  </div>

                </article>
              `
              : ""
          }

        </div>
      `;

    } else if (scene.type === "weddingWishes") {

      const invitedGuestName = getInvitedGuestNameRaw();
      const escapedGuestName = invitedGuestName ? escapeHtml(invitedGuestName) : "";

      section.innerHTML = `
        <div class="wedding-wishes-card">
          <p class="small-text reveal-child delay-1">
            ${scene.smallText}
          </p>

          <h1 class="reveal-child delay-2">
            ${scene.title}
          </h1>

          <p class="wedding-wishes-intro reveal-child delay-3">
            ${scene.intro}
          </p>

          <form class="wedding-wishes-form reveal-child delay-3" id="weddingWishesForm" method="POST" target="weddingWishesSubmitFrame">
            <input type="hidden" name="invitationToken" value="${verifiedInvitationToken}">
            <label for="weddingWishName">Your name</label>
            <input
              id="weddingWishName"
              name="guestName"
              type="text"
              maxlength="80"
              required
              autocomplete="name"
              value="${escapedGuestName}"
              placeholder="Enter your name"
              readonly
              aria-readonly="true"
            >

            <label for="weddingWishMessage">Your wish for us</label>
            <textarea
              id="weddingWishMessage"
              name="message"
              rows="4"
              maxlength="500"
              required
              placeholder="Write your wedding wish here..."
            ></textarea>

            <div class="wedding-wishes-honeypot" aria-hidden="true">
              <label for="weddingWishWebsite">Leave this field empty</label>
              <input
                id="weddingWishWebsite"
                name="website"
                type="text"
                tabindex="-1"
                autocomplete="off"
              >
            </div>

            <input type="hidden" name="action" value="add">

            <div class="wedding-wishes-form-footer">
              <span class="wedding-wishes-character-count" id="weddingWishCharacterCount">0 / 500</span>
              <button class="guest-action-button wedding-wishes-submit" type="submit">
                Send Your Wish
              </button>
            </div>

            <p class="wedding-wishes-status" id="weddingWishesStatus" role="status" aria-live="polite">
              Your message will be visible to other guests.
            </p>
          </form>

          <div class="wedding-wishes-divider" aria-hidden="true">
            <span></span><i>✦</i><span></span>
          </div>

          <div class="wedding-wishes-list" id="weddingWishesList" aria-live="polite">
            <p class="wedding-wishes-empty">Loading wishes...</p>
          </div>
        </div>

        <iframe
          name="weddingWishesSubmitFrame"
          id="weddingWishesSubmitFrame"
          title="Wedding wish submission"
          class="rsvp-hidden-frame"
        ></iframe>
      `;

    } else if (scene.type === "weddingClosing") {

      section.innerHTML = `
        <div class="wedding-closing-card">

          <p class="wedding-closing-small reveal-child delay-1">
            ${scene.smallText}
          </p>

          <div class="wedding-closing-symbol reveal-child delay-2">
            ✦
          </div>

          <h1 class="reveal-child delay-2">
            ${scene.title}
          </h1>

          <p class="wedding-closing-body reveal-child delay-3">
            ${scene.body}
          </p>

          <p class="wedding-closing-signature reveal-child delay-3">
            ${scene.signature}
          </p>

        </div>
      `;

    } else if (scene.type === "holdHand") {  
        section.innerHTML = `
          <div class="hold-hand-card">
            <p class="small-text reveal-child delay-1">${scene.smallText}</p>
            <h1 class="reveal-child delay-2">${scene.title}</h1>
            <p class="intro-text reveal-child delay-3">${scene.body}</p>

            <button class="hold-hand-button" id="holdHandBtn" aria-label="Hold my hand">
              <span class="hold-hand-icon">♡</span>
              <span class="hold-hand-progress"></span>
            </button>

            <p class="hold-hand-instruction" id="holdHandInstruction">
              Press and hold.
            </p>
          </div>
        `;

        } else if (scene.type === "letter") {

          section.innerHTML = `
            <div class="letter-card">
              <p class="small-text reveal-child delay-1">${scene.smallText}</p>
              <h1 class="reveal-child delay-2">${scene.title}</h1>
              <p class="intro-text reveal-child delay-3">
                I saved this part for last.
              </p>

              <button class="envelope" id="envelopeBtn" aria-label="Open letter">
                <div class="envelope-back"></div>
                <div class="letter-paper">
                  <p>${scene.body}</p>
                </div>
                <div class="envelope-front"></div>
                <div class="envelope-flap"></div>
              </button>

              <p class="letter-instruction" id="letterInstruction">
                Tap the envelope.
              </p>

              <button class="letter-next" id="letterNextBtn" style="display:none">
                Continue
              </button>
            </div>
          `;




        } else if (scene.type === "ending") {

          section.innerHTML = `
            <div class="ending-card">
              <p class="ending-line ending-delay-1">${scene.smallText}</p>
              <p class="ending-line ending-delay-2">But our story doesn't.</p>

              <h1 class="ending-title ending-delay-3">${scene.title}</h1>

              <p class="ending-body ending-delay-4">${scene.body}</p>

              <p class="ending-final ending-delay-5">${scene.finalText}</p>
            </div>
          `;
        

        } else if (scene.type === "breath") {

          section.innerHTML = `
            <div class="breath-card">
              ${scene.lines.map((line, index) => `
                <p class="breath-line breath-delay-${index + 1}">
                  ${line}
                </p>
              `).join("")}
            </div>
          `;
        
        } else if (scene.type === "adventureCarousel") {

          section.innerHTML = `
            <div class="journey-gallery-card">

              <p class="small-text reveal-child delay-1">
                ${scene.smallText}
              </p>

              <h1 class="reveal-child delay-2">
                ${scene.title}
              </h1>

              <p class="intro-text reveal-child delay-3">
                ${scene.intro}
              </p>

              <div class="journey-collage" aria-label="Our pre-wedding photo gallery">
                ${scene.images.map((image, index) => `
                  <figure class="journey-photo journey-photo-${(index % 10) + 1}">
                    <img
                      src="${image.replace(/\.webp$/i, ".thumb.webp")}"
                      data-full-src="${image}"
                      alt="Albert and Novia pre-wedding photo ${index + 1}"
                      loading="${index < 2 ? "eager" : "lazy"}"
                      decoding="async"
                      fetchpriority="${index === 0 ? "high" : "auto"}"
                    >
                  </figure>
                `).join("")}
              </div>

              <p class="intro-text adventure-reflection reveal">
                ${scene.reflection}
              </p>

              <p class="adventure-final-text reveal">
                ${scene.finalText}
              </p>

            </div>
          `;
                
        } else if (scene.type === "mahjong") {

        section.innerHTML = `
          <div class="mahjong-card">
            <p class="small-text reveal-child delay-1">${scene.smallText}</p>
            <h1 class="reveal-child delay-2">${scene.title}</h1>
            <p class="intro-text reveal-child delay-3">${scene.body}</p>

            <div class="table-tile" id="tableTile"></div>

            <div class="mahjong-hand" id="mahjongHand"></div>

            <button class="mahjong-action" id="dealBtn">
                Deal.
            </button>

            <div class="mahjong-choice-row" id="mahjongChoiceRow" style="display:none">
              <button
                class="mahjong-action"
                id="pongBtn"
                type="button">
                PONG!
              </button>

              <button
                class="mahjong-action mahjong-pass"
                id="passBtn"
                type="button">
                PASS
              </button>
            </div>
            <p class="mahjong-instruction" id="mahjongInstruction">
              Tap Deal to begin.
            </p>
          </div>
        `;

      } else if (scene.type === "chapter") {

        section.innerHTML = `
          <div class="chapter-card">
            <p class="small-text reveal-child delay-1">${scene.smallText}</p>
            <h1 class="reveal-child delay-2">${scene.title}</h1>
      
        ${scene.moments.map(moment => `
          <div class="chapter-moment reveal">
            <div class="memory-frame reveal-child delay-1">
              <div class="memory-light"></div>

              ${
                moment.images
                  ? `
                    <div class="memory-pair">
                      ${moment.images.map((image, index) => `
                        <div class="memory-pair-photo">
                          <img
                            src="${image}"
                            alt="${scene.title} — paired memory ${index + 1}"
                          >
                        </div>
                      `).join("")}
                    </div>
                  `
                  : `
                    <div class="photo-placeholder">
                      <img
                        src="${moment.image}"
                        alt="${scene.title}"
                      >
                    </div>
                  `
              }
            </div>

            <p class="intro-text reveal-child delay-2">
              ${moment.text}
            </p>
          </div>
        `).join("")}
            </div>
        `;
      
      } else if(scene.type === "photo") {
      
        section.innerHTML = `
          <div class="photo-card">
      
            <div class="photo-placeholder">
              <img src="${scene.image}" alt="${scene.title}">
            </div>
      
            <div class="photo-text">
              <p class="small-text">${scene.smallText}</p>
              <h1>${scene.title}</h1>
              <p class="intro-text">${scene.body}</p>
            </div>
      
          </div>
        `;
      
      } else {
      
        section.innerHTML = `
          <div class="scene-content">
            <p class="small-text">${scene.smallText}</p>
            <h1>${scene.title}</h1>
            <p class="intro-text">${scene.body}</p>
          </div>
        `;
      
      }

app.appendChild(section);

// Wedding Wishes: public approved list, with submissions stored in a private
// Google Sheet through a separate Apps Script web app. Guest content is rendered
// with textContent rather than HTML so submitted wishes cannot inject markup.
if (scene.type === "weddingWishes") {
  const wishesApiUrl = String(scene.webAppUrl || "").trim();
  const wishesForm = section.querySelector("#weddingWishesForm");
  const wishesFrame = section.querySelector("#weddingWishesSubmitFrame");
  const wishesStatus = section.querySelector("#weddingWishesStatus");
  const wishesList = section.querySelector("#weddingWishesList");
  const wishNameInput = section.querySelector("#weddingWishName");
  const wishMessageInput = section.querySelector("#weddingWishMessage");
  const wishWebsiteInput = section.querySelector("#weddingWishWebsite");
  const wishCount = section.querySelector("#weddingWishCharacterCount");
  const wishSubmitButton = section.querySelector(".wedding-wishes-submit");

  const setWishesStatus = (message, state = "") => {
    if (!wishesStatus) return;
    wishesStatus.textContent = message;
    wishesStatus.classList.toggle("is-success", state === "success");
    wishesStatus.classList.toggle("is-error", state === "error");
  };

  const formatWishDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta"
    }).format(date);
  };

  const renderWeddingWishes = (items) => {
    if (!wishesList) return;
    wishesList.replaceChildren();

    if (!Array.isArray(items) || items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "wedding-wishes-empty";
      empty.textContent = "Be the first to leave us a wish.";
      wishesList.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const article = document.createElement("article");
      article.className = "wedding-wish-item";

      const name = document.createElement("h3");
      name.className = "wedding-wish-name";
      name.textContent = String(item.name || "A Wedding Guest");

      const date = document.createElement("time");
      date.className = "wedding-wish-date";
      date.textContent = formatWishDate(item.timestamp);
      if (item.timestamp) date.dateTime = String(item.timestamp);

      const message = document.createElement("p");
      message.className = "wedding-wish-message";
      message.textContent = String(item.message || "");

      article.append(name, date, message);
      wishesList.appendChild(article);
    });
  };

  const loadWeddingWishes = (onComplete) => {
    if (!wishesApiUrl) {
      if (wishesList) {
        const empty = document.createElement("p");
        empty.className = "wedding-wishes-empty";
        empty.textContent = "Our wedding wishes book is being prepared. Please check back soon.";
        wishesList.replaceChildren(empty);
      }
      if (typeof onComplete === "function") onComplete([]);
      return;
    }

    let endpoint;
    try {
      endpoint = new URL(wishesApiUrl);
      if (endpoint.protocol !== "https:") throw new Error("HTTPS is required.");
    } catch (error) {
      setWishesStatus("The wishes book is not configured correctly yet.", "error");
      if (typeof onComplete === "function") onComplete([]);
      return;
    }

    const callbackName = "weddingWishesCallback";
    const requestScript = document.createElement("script");
    let finished = false;

    const finish = (items) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(requestTimeout);
      requestScript.remove();
      try {
        delete window[callbackName];
      } catch (_) {
        window[callbackName] = undefined;
      }
      if (Array.isArray(items)) renderWeddingWishes(items);
      if (typeof onComplete === "function") onComplete(Array.isArray(items) ? items : []);
    };

    const requestTimeout = window.setTimeout(() => {
      finish(null);
      setWishesStatus("We couldn't load the wishes just now. Please refresh the page.", "error");
    }, 12000);

    window[callbackName] = (payload) => {
      if (!payload || payload.ok !== true || !Array.isArray(payload.wishes)) {
        finish(null);
        setWishesStatus("We couldn't load the wishes just now. Please try again later.", "error");
        return;
      }
      finish(payload.wishes);
    };

    endpoint.searchParams.set("action", "list");
    endpoint.searchParams.set("callback", "window." + callbackName);
    endpoint.searchParams.set("cacheBust", String(Date.now()));
    requestScript.async = true;
    requestScript.src = endpoint.toString();
    requestScript.onerror = () => {
      finish(null);
      setWishesStatus("We couldn't connect to the wishes book. Please try again later.", "error");
    };
    document.head.appendChild(requestScript);
  };

  if (wishMessageInput && wishCount) {
    wishMessageInput.addEventListener("input", () => {
      wishCount.textContent = wishMessageInput.value.length + " / 500";
    });
  }

  if (!wishesApiUrl) {
    if (wishSubmitButton) wishSubmitButton.disabled = true;
    setWishesStatus("Our wishes book is being prepared. Please check back soon.");
  } else {
    loadWeddingWishes();
  }

  if (wishesForm && wishesFrame && wishSubmitButton) {
    let waitingForWish = false;
    let wishSubmissionTimeout = null;
    let pendingWish = null;

    const finishWishSubmission = (success, message) => {
      waitingForWish = false;
      if (wishSubmissionTimeout) {
        window.clearTimeout(wishSubmissionTimeout);
        wishSubmissionTimeout = null;
      }
      wishSubmitButton.disabled = false;
      wishSubmitButton.textContent = "Send Your Wish";
      setWishesStatus(message, success ? "success" : "error");
      if (success) {
        wishesForm.reset();
        if (wishCount) wishCount.textContent = "0 / 500";
        if (wishNameInput && wishNameInput.readOnly) {
          wishNameInput.value = getInvitedGuestNameRaw();
        }
      }
    };

    wishesFrame.addEventListener("load", () => {
      if (!waitingForWish || !pendingWish) return;

      loadWeddingWishes((items) => {
        const saved = items.some((item) =>
          String(item.name || "") === pendingWish.name &&
          String(item.message || "") === pendingWish.message
        );

        if (saved) {
          finishWishSubmission(
            true,
            "Thank you! Your wish has been added to our wedding wishes book."
          );
        } else {
          finishWishSubmission(
            false,
            "We couldn't confirm that your wish was saved. Please try again."
          );
        }
        pendingWish = null;
      });
    });

    wishesForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (waitingForWish) return;

      if (wishWebsiteInput && wishWebsiteInput.value.trim()) {
        setWishesStatus("Thank you!", "success");
        return;
      }

      const name = wishNameInput ? wishNameInput.value.trim().slice(0, 80) : "";
      const message = wishMessageInput ? wishMessageInput.value.trim().slice(0, 500) : "";

      if (!name || !message) {
        setWishesStatus("Please enter your name and a short wish.", "error");
        return;
      }

      if (!wishesApiUrl) {
        setWishesStatus("Our wishes book is being prepared. Please check back soon.");
        return;
      }

      pendingWish = { name, message };
      waitingForWish = true;
      wishSubmitButton.disabled = true;
      wishSubmitButton.textContent = "Sending...";
      setWishesStatus("Sending your wish...");

      wishesForm.action = wishesApiUrl;
      wishesForm.method = "POST";
      wishesForm.target = "weddingWishesSubmitFrame";

      wishSubmissionTimeout = window.setTimeout(() => {
        if (!waitingForWish) return;
        pendingWish = null;
        finishWishSubmission(
          false,
          "We couldn't confirm your wish was saved. Please check your connection and try again."
        );
      }, 20000);

      wishesForm.submit();
    });
  }
}

// Private gift confirmations are written to a separate tab in the existing spreadsheet.
if (scene.type === "guestDetails" && scene.gift && scene.gift.enabled) {
  const giftApiUrl = String(scene.giftConfirmationUrl || "").trim();
  const giftForm = section.querySelector("#giftConfirmationForm");
  const giftFrame = section.querySelector("#giftConfirmationFrame");
  const giftStatus = section.querySelector("#giftConfirmationStatus");
  const giftSubmit = section.querySelector(".gift-confirmation-submit");
  const giftAmountField = section.querySelector("#giftAmountField");
  const giftAmountInput = section.querySelector("#giftConfirmationAmount");
  const giftDeliveryField = section.querySelector("#giftDeliveryField");
  const giftNameInput = section.querySelector("#giftConfirmationName");
  const giftWebsiteInput = section.querySelector("#giftConfirmationWebsite");
  const giftTypeInputs = Array.from(section.querySelectorAll('input[name="giftType"]'));
  const selectedGiftType = () => giftTypeInputs.find((input) => input.checked)?.value || "Bank transfer";
  const setGiftStatus = (message, state = "") => {
    if (!giftStatus) return;
    giftStatus.textContent = message;
    giftStatus.classList.toggle("is-success", state === "success");
    giftStatus.classList.toggle("is-error", state === "error");
  };
  const updateGiftFields = () => {
    const physical = selectedGiftType() === "Physical gift";
    if (giftAmountField) giftAmountField.hidden = physical;
    if (giftAmountInput) giftAmountInput.required = !physical;
    if (giftDeliveryField) giftDeliveryField.hidden = !physical;
  };
  giftTypeInputs.forEach((input) => input.addEventListener("change", updateGiftFields));
  updateGiftFields();

  if (!giftApiUrl && giftSubmit) {
    giftSubmit.disabled = true;
    setGiftStatus("Gift confirmation is not available yet.", "error");
  }

  if (giftForm && giftFrame && giftSubmit && giftApiUrl) {
    let waitingForGift = false;
    let giftTimeout = null;
    const finishGiftSubmission = (success, message) => {
      waitingForGift = false;
      if (giftTimeout) { window.clearTimeout(giftTimeout); giftTimeout = null; }
      giftSubmit.disabled = false;
      giftSubmit.textContent = "Submit Confirmation";
      setGiftStatus(message, success ? "success" : "error");
      if (success) {
        giftForm.reset();
        if (giftNameInput && giftNameInput.readOnly) giftNameInput.value = getInvitedGuestNameRaw();
        updateGiftFields();
      }
    };
    window.addEventListener("message", (event) => {
      // Apps Script HTML Service may postMessage through its sandbox wrapper,
      // so event.source is not always the named form iframe's contentWindow.
      // Only handle our specific response while a gift submission is pending.
      if (!event.data || event.data.type !== "wedding-gift-confirmation" || !waitingForGift) return;
      finishGiftSubmission(event.data.ok === true, event.data.ok === true
        ? "Thank you! Your gift confirmation has been sent privately to us."
        : "We could not save your confirmation. Please check your details and try again.");
    });
    giftForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (waitingForGift) return;
      if (giftWebsiteInput && giftWebsiteInput.value.trim()) { setGiftStatus("Thank you!", "success"); return; }
      const name = giftNameInput ? giftNameInput.value.trim() : "";
      const giftType = selectedGiftType();
      const amount = giftAmountInput ? giftAmountInput.value.trim() : "";
      if (!name || (giftType === "Bank transfer" && (!amount || Number(amount) <= 0))) {
        setGiftStatus("Please enter your name and the transfer amount.", "error");
        return;
      }
      let endpoint;
      try { endpoint = new URL(giftApiUrl); if (endpoint.protocol !== "https:") throw new Error("HTTPS is required."); }
      catch (_) { setGiftStatus("Gift confirmation is not configured correctly.", "error"); return; }
      waitingForGift = true;
      giftSubmit.disabled = true;
      giftSubmit.textContent = "Submitting...";
      setGiftStatus("Sending your confirmation...");
      giftForm.action = endpoint.toString();
      giftForm.method = "POST";
      giftForm.target = "giftConfirmationFrame";
      giftTimeout = window.setTimeout(() => {
        if (waitingForGift) finishGiftSubmission(false, "We could not confirm your submission. Please try again.");
      }, 20000);
      giftForm.submit();
    });
  }
}
// Open Google Calendar with the confirmed reception details prefilled.
// "Until Finished" has no fixed end time, so this is a date reminder with the
// 6:30 PM WIB start stated clearly in the event title and description.
if (scene.type === "weddingDetails" && wedding.projectStatus !== "concept") {
  const calendarButton = section.querySelector("#addWeddingToCalendar");

  if (calendarButton && scene.reception) {
    calendarButton.addEventListener("click", () => {
      const reception = scene.reception;
      const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];

      const dateParts = String(reception.date || "").trim().split(" ");
      const day = Number.parseInt(dateParts[0], 10);
      const month = months.indexOf(dateParts[1]);
      const year = Number.parseInt(dateParts[2], 10);

      if (!day || month < 0 || !year) {
        console.error("Unable to open Google Calendar: reception date is invalid.");
        return;
      }

      const date = new Date(Date.UTC(year, month, day));
      const nextDate = new Date(Date.UTC(year, month, day + 1));
      const formatDate = (value) =>
        value.toISOString().slice(0, 10).replaceAll("-", "");

      const location = [
        reception.venueName,
        reception.venueAddress
      ].filter(Boolean).join(", ");

      const details = [
        "Reception time: " + reception.time + " WIB.",
        "We look forward to celebrating with you.",
        reception.mapsLink ? "Venue map: " + reception.mapsLink : ""
      ].filter(Boolean).join("\n");

      const parameters = new URLSearchParams({
        action: "TEMPLATE",
        text: "Albert & Novia — Wedding Reception",
        dates: formatDate(date) + "/" + formatDate(nextDate),
        details,
        location,
        ctz: "Asia/Jakarta"
      });

      const calendarUrl =
        "https://calendar.google.com/calendar/render?" + parameters.toString();

      // Keep the invitation open in its current tab so guests can return
      // without navigating away from the page and interrupting the music.
      window.open(calendarUrl, "_blank", "noopener,noreferrer");
    });
  }
}

// Couple portraits are optional until the files are added to images/couple/.
// Fit the original image inside its circular window so movement adjusts the crop,
// rather than dragging a square image away and exposing the dark frame background.
section.querySelectorAll(".couple-profile-portrait img").forEach((image) => {
  const portrait = image.closest(".couple-profile-portrait");
  const photoWindow = image.closest(".couple-profile-photo-window");

  const fitPortraitImage = () => {
    if (!image.naturalWidth || !image.naturalHeight || !photoWindow) return;

    const frameWidth = photoWindow.clientWidth;
    const frameHeight = photoWindow.clientHeight;
    if (!frameWidth || !frameHeight) return;

    const moveX = Number.parseFloat(image.style.getPropertyValue("--portrait-move-x")) || 0;
    const moveY = Number.parseFloat(image.style.getPropertyValue("--portrait-move-y")) || 0;
    const requestedZoom = Math.max(
      1,
      Number.parseFloat(image.style.getPropertyValue("--portrait-zoom")) || 1
    );

    // Start with a cover-sized image that preserves its original aspect ratio.
    const coverScale = Math.max(
      frameWidth / image.naturalWidth,
      frameHeight / image.naturalHeight
    );
    const baseWidth = image.naturalWidth * coverScale;
    const baseHeight = image.naturalHeight * coverScale;

    // Auto-add only enough coverage to prevent empty edges when the photo is moved.
    const offsetX = (moveX / 100) * frameWidth;
    const offsetY = (moveY / 100) * frameHeight;
    const coverageZoomX = (frameWidth + 2 * Math.abs(offsetX)) / baseWidth;
    const coverageZoomY = (frameHeight + 2 * Math.abs(offsetY)) / baseHeight;
    const actualZoom = Math.max(requestedZoom, coverageZoomX, coverageZoomY);

    image.style.width = `${baseWidth * actualZoom}px`;
    image.style.height = `${baseHeight * actualZoom}px`;
    image.style.left = `calc(50% + ${moveX}%)`;
    image.style.top = `calc(50% + ${moveY}%)`;
  };

  const showPortrait = () => {
    fitPortraitImage();
    portrait.classList.remove("is-missing");
    portrait.classList.add("is-loaded");
  };

  const showPlaceholder = () => {
    portrait.classList.remove("is-loaded");
    portrait.classList.add("is-missing");
  };

  image.addEventListener("load", showPortrait, { once: true });
  image.addEventListener("error", showPlaceholder, { once: true });

  if (image.complete) {
    if (image.naturalWidth > 0) {
      showPortrait();
    } else {
      showPlaceholder();
    }
  }

  if ("ResizeObserver" in window) {
    const portraitResizeObserver = new ResizeObserver(fitPortraitImage);
    portraitResizeObserver.observe(photoWindow);
  } else {
    window.addEventListener("resize", fitPortraitImage, { passive: true });
  }
});

  const rsvpForm = section.querySelector("#weddingRsvpForm");
  const rsvpFrame = section.querySelector("#weddingRsvpFrame");
  const rsvpStatus = section.querySelector("#rsvpFormStatus");
  if (rsvpForm && rsvpFrame && rsvpStatus) {
    let waitingForRsvpResponse = false;
    let rsvpResponseTimeout = null;
    let activeRsvpRequestId = "";
    const submitButton = rsvpForm.querySelector('button[type="submit"]');

    const finishRsvpSubmission = (isSuccess, message) => {
      waitingForRsvpResponse = false;
      if (rsvpResponseTimeout) {
        window.clearTimeout(rsvpResponseTimeout);
        rsvpResponseTimeout = null;
      }
      rsvpStatus.textContent = message;
      rsvpStatus.classList.toggle("is-success", isSuccess);
      rsvpStatus.classList.toggle("is-error", !isSuccess);
      if (isSuccess) rsvpForm.reset();
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit RSVP";
      }
    };

    const handleRsvpMessage = (event) => {
      if (!waitingForRsvpResponse) return;
      const result = event.data;
      if (!result || result.type !== "wedding-rsvp-result") return;
      if (result.requestId !== activeRsvpRequestId) return;
      if (result.status === "success") {
        finishRsvpSubmission(
          true,
          "Thank you! Your RSVP has been saved. We look forward to celebrating with you."
        );
      } else {
        finishRsvpSubmission(
          false,
          result.message || "Sorry, your RSVP could not be saved. Please check your details and try again."
        );
      }
      window.removeEventListener("message", handleRsvpMessage);
    };

    rsvpForm.addEventListener("invalid", (event) => {
      const field = event.target;
      if (field && field.id === "rsvpMobileNumber" && field.validity.patternMismatch) {
        rsvpStatus.textContent = "Please enter a valid mobile number using 7–25 digits (you may include +, spaces, or brackets).";
        rsvpStatus.classList.remove("is-success");
        rsvpStatus.classList.add("is-error");
      }
    }, true);

    rsvpForm.addEventListener("submit", () => {
      if (waitingForRsvpResponse) return;
      waitingForRsvpResponse = true;
      activeRsvpRequestId = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : String(Date.now()) + "-" + Math.random().toString(36).slice(2);
      let requestIdField = rsvpForm.querySelector('input[name="requestId"]');
      if (!requestIdField) {
        requestIdField = document.createElement("input");
        requestIdField.type = "hidden";
        requestIdField.name = "requestId";
        rsvpForm.appendChild(requestIdField);
      }
      requestIdField.value = activeRsvpRequestId;
      rsvpStatus.textContent = "Sending your RSVP… Please wait.";
      rsvpStatus.classList.remove("is-success", "is-error");
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending…";
      }

      window.addEventListener("message", handleRsvpMessage);
      rsvpResponseTimeout = window.setTimeout(() => {
        finishRsvpSubmission(
          false,
          "We haven't received confirmation yet. Your RSVP may not have been saved. Please try again in a moment."
        );
        window.removeEventListener("message", handleRsvpMessage);
      }, 20000);
    });
  }

  const copyAccountButton = section.querySelector("[data-copy-account]");

  if (copyAccountButton) {
    copyAccountButton.addEventListener("click", async () => {
      const accountNumber =
        copyAccountButton.dataset.copyAccount;

      try {
        await navigator.clipboard.writeText(accountNumber);

        const originalText = copyAccountButton.textContent;
        copyAccountButton.textContent = "Copied";

        setTimeout(() => {
          copyAccountButton.textContent = originalText;
        }, 1800);
      } catch (error) {
        console.warn("Unable to copy account number:", error);
      }
    });
  }
    if (scene.type === "mahjong") {
      setupMahjongGame(section);
    }

    if (scene.type === "holdHand") {
      setupHoldHand(section);
    }

    if (scene.type === "letter") {
      setupLetter(section);
    }
    });

    setupRevealAnimation();
    setupParallax();
    setupAtmosphereEngine();
    setupMusicSceneObserver();
    }



  function setupParallax() {
    if (parallaxStarted) return;
    parallaxStarted = true;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    if (isMobile) {
      return;
    }

    let ticking = false;

    function updateParallax() {
      const photos = document.querySelectorAll(".photo-placeholder img");

      photos.forEach(photo => {
        const rect = photo.getBoundingClientRect();
        const offset = rect.top * -0.035;
        const limitedOffset = Math.max(-34, Math.min(34, offset));

        photo.style.transform =
          `translateY(${limitedOffset}px) scale(1.1)`;
      });

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateParallax();
  }
    
  function setupHoldHand(section) {
    const button = section.querySelector("#holdHandBtn");
    const instruction = section.querySelector("#holdHandInstruction");

    if (!button || !instruction) return;

    let holdTimer = null;
    let completed = false;

    function startHolding() {
      if (completed) return;

      button.classList.add("holding");
      instruction.textContent = "Stay with me...";

      if (navigator.vibrate) {
        navigator.vibrate(35);
      }

      holdTimer = setTimeout(() => {
        completed = true;

        button.classList.remove("holding");
        button.classList.add("completed");

        instruction.innerHTML = `
          Thank you.<br>
          For never letting go.
        `;

        if (navigator.vibrate) {
          navigator.vibrate([40, 40, 60]);
        }
      }, 2200);
    }

    function stopHolding() {
      if (completed) return;

      clearTimeout(holdTimer);
      button.classList.remove("holding");
      instruction.textContent = "Press and hold.";
    }

    button.addEventListener("mousedown", startHolding);
    button.addEventListener("mouseup", stopHolding);
    button.addEventListener("mouseleave", stopHolding);

    button.addEventListener("touchstart", (event) => {
      event.preventDefault();
      startHolding();
    });

    button.addEventListener("touchend", stopHolding);
    button.addEventListener("touchcancel", stopHolding);
  }

  const storySounds = {
    opening_note: new Audio("audio/opening_note_2.mp3"),
    paper_wave: new Audio("audio/paper_wave_2.mp3")
  };

  function playStorySound(type) {
    const sound = storySounds[type];
    if (!sound) return;

    sound.pause();
    sound.currentTime = 0;
    sound.volume = 0.45;

    sound.play().catch(error => {
      console.warn(`Story sound failed: ${type}`, error);
    });
  }


  function setupLetter(section) {
    const envelope = section.querySelector("#envelopeBtn");
    const instruction = section.querySelector("#letterInstruction");
    const nextBtn = section.querySelector("#letterNextBtn");

    if (!envelope || !instruction || !nextBtn) return;

    let opened = false;
    let unfolded = false;

    envelope.addEventListener("click", () => {
      if (!opened) {
        opened = true;
        playStorySound("opening_note");
        envelope.classList.add("opened");
        instruction.textContent = "Tap the letter.";

        return;
      }

      if (!unfolded) {
        unfolded = true;
        playStorySound("paper_wave");
        envelope.classList.add("unfolded");
        instruction.textContent = "";

        setTimeout(() => {
          nextBtn.style.display = "inline-block";
        }, 700);
      }
    });

    nextBtn.addEventListener("click", () => {
      const endingSection = [...document.querySelectorAll(".story-section")]
        .find(section => section.textContent.includes("See you in Chapter Four"));

      if (endingSection) {
        endingSection.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    });
  }

  function setupAtmosphereEngine() {
    const isChineseLuxury =
      document.documentElement.dataset.weddingTheme === "chinese-luxury";

    const atmospheres = isChineseLuxury
      ? [
          {
            scene: "chapterIntro",
            base: [246, 235, 218],
            glow: [221, 164, 82, 0.16],
            glowPos: [50, 34],
            vignette: 0.045
          },
          {
            scene: "weddingDetails",
            base: [248, 238, 223],
            glow: [186, 53, 49, 0.075],
            glowPos: [50, 32],
            vignette: 0.04
          },
          {
            scene: "ourJourney",
            base: [244, 232, 213],
            glow: [218, 159, 72, 0.13],
            glowPos: [52, 35],
            vignette: 0.05
          },
          {
            scene: "guestDetails",
            base: [247, 236, 220],
            glow: [181, 45, 43, 0.065],
            glowPos: [50, 37],
            vignette: 0.04
          },
          {
            scene: "futurePromise",
            base: [242, 227, 207],
            glow: [218, 157, 69, 0.12],
            glowPos: [50, 43],
            vignette: 0.055
          },
          {
            scene: "closingInvitation",
            base: [239, 220, 197],
            glow: [174, 39, 38, 0.07],
            glowPos: [50, 42],
            vignette: 0.06
          }
        ]
      : [
          {
            scene: "chapterIntro",
            base: [7, 6, 5],
            glow: [212, 175, 55, 0.055],
            glowPos: [50, 40],
            vignette: 0.8
          },
          {
            scene: "weddingDetails",
            base: [11, 9, 7],
            glow: [212, 175, 55, 0.065],
            glowPos: [50, 36],
            vignette: 0.72
          },
          {
            scene: "ourJourney",
            base: [10, 11, 14],
            glow: [135, 150, 190, 0.05],
            glowPos: [52, 34],
            vignette: 0.74
          },
          {
            scene: "guestDetails",
            base: [10, 8, 7],
            glow: [212, 175, 55, 0.055],
            glowPos: [50, 38],
            vignette: 0.76
          },
          {
            scene: "futurePromise",
            base: [4, 4, 4],
            glow: [212, 175, 55, 0.035],
            glowPos: [50, 48],
            vignette: 0.86
          },
          {
            scene: "closingInvitation",
            base: [2, 2, 2],
            glow: [212, 175, 55, 0.04],
            glowPos: [50, 45],
            vignette: 0.9
          }
        ];
  function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function mixColor(a, b, t) {
      return [
        Math.round(lerp(a[0], b[0], t)),
        Math.round(lerp(a[1], b[1], t)),
        Math.round(lerp(a[2], b[2], t))
      ];
    }

    function mixPosition(a, b, t) {
      return [
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t)
      ];
    }

    function mixGlow(a, b, t) {
      return [
        Math.round(lerp(a[0], b[0], t)),
        Math.round(lerp(a[1], b[1], t)),
        Math.round(lerp(a[2], b[2], t)),
        lerp(a[3], b[3], t)
      ];
    }

    function updateAtmosphere() {
      const sections = [...document.querySelectorAll(".story-section")];

      if (!sections.length) return;

      const viewportCenter = window.innerHeight / 2;

      let currentIndex = 0;

      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();

        if (rect.top <= viewportCenter) {
          currentIndex = index;
        }
      });

      const currentSection = sections[currentIndex];
      const nextSection = sections[currentIndex + 1];

      const currentScene = currentSection?.dataset.scene;
      const nextScene = nextSection?.dataset.scene;

      const currentAtmosphere = atmospheres.find(a => a.scene === currentScene);
      const nextAtmosphere = atmospheres.find(a => a.scene === nextScene) || currentAtmosphere;

      if (!currentAtmosphere || !nextAtmosphere) return;

      const currentRect = currentSection.getBoundingClientRect();
      const progress = Math.min(
        Math.max((viewportCenter - currentRect.top) / currentRect.height, 0),
        1
      );

      const smoothProgress = progress * progress * (3 - 2 * progress);

      const base = mixColor(currentAtmosphere.base, nextAtmosphere.base, smoothProgress);
      const glow = mixGlow(currentAtmosphere.glow, nextAtmosphere.glow, smoothProgress);
      const vignette = lerp(currentAtmosphere.vignette, nextAtmosphere.vignette, smoothProgress);
      const glowPos = mixPosition(currentAtmosphere.glowPos, nextAtmosphere.glowPos, smoothProgress);

      document.body.style.setProperty(
        "--atmosphere-base",
        `rgb(${base[0]}, ${base[1]}, ${base[2]})`
      );

      document.body.style.setProperty(
        "--atmosphere-glow",
        `rgba(${glow[0]}, ${glow[1]}, ${glow[2]}, ${glow[3]})`
      );

      document.body.style.setProperty(
        "--atmosphere-glow-x",
        `${glowPos[0]}%`
      );

      document.body.style.setProperty(
        "--atmosphere-glow-y",
        `${glowPos[1]}%`
      );

      document.body.style.setProperty(
        "--atmosphere-vignette",
        `rgba(0,0,0,${vignette})`
      );
    }

    window.addEventListener("scroll", updateAtmosphere, { passive: true });
    updateAtmosphere();
  }

  let lastMusicAct = null;

  function updateMusicForScene(sceneName) {
    if (!sceneName) return;

    let nextAct = "act1";

    if (sceneName === "mahjongMemory") {
      SoundDirector.duck(0.1);
      return;
    }

    if (
      sceneName === "funnyUs" ||
      sceneName === "littleThings" ||
      sceneName === "reflection" ||
      sceneName === "holdHand" ||
      sceneName === "beforeLetterBreath"
    ) {
      nextAct = "act2";
    }

    if (
      sceneName === "finalLetter" ||
      sceneName === "ending"
    ) {
      nextAct = "act3";
    }

    SoundDirector.restore();

    if (lastMusicAct === nextAct) return;

    lastMusicAct = nextAct;

    console.log("Changing music to:", nextAct);

    SoundDirector.play(nextAct);
  }

  function setupMusicSceneObserver() {
    const sections = [
      ...document.querySelectorAll(".story-section[data-scene]")
    ];

    if (!sections.length) return;

    let ticking = false;
    let activeScene = null;

    function updateActiveMusicScene() {
      // Music changes when a section reaches about
      // 35% down from the top of the screen.
      const triggerPoint = window.innerHeight * 0.35;

      let selectedSection = sections[0];

      sections.forEach(section => {
        const rect = section.getBoundingClientRect();

        /*
          Select the latest section whose top has passed
          the trigger line.

          This works even when a section is very tall.
        */
        if (rect.top <= triggerPoint) {
          selectedSection = section;
        }
      });

      const nextScene = selectedSection.dataset.scene;

      if (nextScene !== activeScene) {
        activeScene = nextScene;

        console.log("Current music scene:", activeScene);

        updateMusicForScene(activeScene);
      }

      ticking = false;
    }

    function requestMusicUpdate() {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(updateActiveMusicScene);
    }

    window.addEventListener(
      "scroll",
      requestMusicUpdate,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      requestMusicUpdate
    );

    updateActiveMusicScene();
  }

  function setupDustEngine() {
    const dustLayer = document.getElementById("dustLayer");
    if (!dustLayer) return;

    const particleCount = 45;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");
      particle.className = "dust-particle";

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.animationDuration = `${10 + Math.random() * 16}s`;
      particle.style.animationDelay = `${Math.random() * 10}s`;

      const size = 1 + Math.random() * 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;

      dustLayer.appendChild(particle);
    }
  }



  function setupRevealAnimation() {

    const reveals = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver((entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                entry.target.classList.add("active");

            }else{

                entry.target.classList.remove("active");

            }

        });

    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -10% 0px"
    });
    
    reveals.forEach(el=>observer.observe(el));

  }

  const musicToggle = document.getElementById("musicToggle");

  const SoundDirector = {
    tracks: {
      act1: new Audio("audio/music-act-1.mp3"),
      act2: new Audio("audio/music-act-2.mp3"),
      act3: new Audio("audio/music-act-3.mp3")
    },

    currentTrack: null,
    targetVolume: 0.35,
    isMuted: false,
    wasPlayingBeforeHide: false,
    fadeTimer: null,
    volumeFadeTimer: null,

    init() {
      Object.values(this.tracks).forEach(track => {
        track.loop = true;
        track.volume = 0;
      });
    },
    async play(trackName) {
      if (this.isMuted) return;

      const nextTrack = this.tracks[trackName];
      if (!nextTrack) return;

      if (this.currentTrack === nextTrack) return;

      try {
        nextTrack.currentTime = 0;
        await nextTrack.play();
      } catch (error) {
        console.warn(`Music track failed: ${trackName}`, error);
        return;
      }

      const previousTrack = this.currentTrack;
      this.currentTrack = nextTrack;

      this.crossfade(previousTrack, nextTrack);
      musicToggle.classList.add("playing");
    },
  crossfade(fromTrack, toTrack) {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    let progress = 0;
    const duration = 3000;
    const interval = 50;
    const steps = duration / interval;

    const fromStartVolume = fromTrack ? fromTrack.volume : 0;
    const toStartVolume = toTrack.volume;

    this.fadeTimer = setInterval(() => {
      progress++;

      const amount = Math.min(progress / steps, 1);

      if (fromTrack) {
        fromTrack.volume = Math.max(
          fromStartVolume * (1 - amount),
          0
        );
      }

      toTrack.volume = Math.min(
        toStartVolume + (this.targetVolume - toStartVolume) * amount,
        this.targetVolume
      );

      if (amount >= 1) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;

        if (fromTrack && fromTrack !== toTrack) {
          fromTrack.pause();
          fromTrack.currentTime = 0;
          fromTrack.volume = 0;
        }

        toTrack.volume = this.targetVolume;
      }
    }, interval);
  },

    duck(volume = 0.1) {
      this.fadeCurrentVolume(volume, 900);
    },

    restore() {
      this.fadeCurrentVolume(this.targetVolume, 1100);
    },

    toggleMute() {
      // If the browser suspended audio while the guest was away, one tap
      // should resume it rather than requiring a mute/unmute cycle.
      if (!this.isMuted && this.currentTrack && this.currentTrack.paused) {
        this.currentTrack.play()
          .then(() => {
            if (!this.isMuted && this.currentTrack) {
              musicToggle.classList.add("playing");
            }
          })
          .catch(error => {
            console.warn("Background music could not resume:", error);
          });
        return;
      }

      this.isMuted = !this.isMuted;

      if (this.isMuted) {
        Object.values(this.tracks).forEach(track => track.pause());
        musicToggle.classList.remove("playing");
      } else {
        if (this.currentTrack) {
          this.currentTrack.play()
            .then(() => musicToggle.classList.add("playing"))
            .catch(error => console.warn("Background music could not start:", error));
          this.currentTrack.volume = this.targetVolume;
        } else {
          this.play("act1");
        }
      }
    },

    rememberPlaybackBeforeHide() {
      // This player has no separate pause control: if a track has started
      // and the guest has not muted it, music is intended to continue.
      // Check intent rather than track.paused because browsers may suspend
      // audio immediately before or during the page visibility event.
      const musicShouldContinue = Boolean(!this.isMuted && this.currentTrack);

      // Preserve the state if both pagehide and visibilitychange fire.
      this.wasPlayingBeforeHide =
        this.wasPlayingBeforeHide || musicShouldContinue;
    },

    async resumeAfterReturn() {
      if (!this.wasPlayingBeforeHide) return;

      this.wasPlayingBeforeHide = false;

      const track = this.currentTrack;
      if (this.isMuted || !track) return;

      try {
        await track.play();
        if (!this.isMuted && this.currentTrack === track) {
          musicToggle.classList.add("playing");
        }
      } catch (error) {
        // Some mobile browsers still require a tap after suspending background audio.
        musicToggle.classList.remove("playing");
        console.warn("Background music needs a tap to resume:", error);
      }
    },


    fadeCurrentVolume(targetVolume, duration = 1000) {
      if (!this.currentTrack || this.isMuted) return;

      if (this.volumeFadeTimer) {
        clearInterval(this.volumeFadeTimer);
        this.volumeFadeTimer = null;
      }

      const track = this.currentTrack;
      const startVolume = track.volume;

      let progress = 0;
      const interval = 50;
      const steps = duration / interval;

      this.volumeFadeTimer = setInterval(() => {
        progress++;

        const amount = Math.min(progress / steps, 1);

        track.volume =
          startVolume + (targetVolume - startVolume) * amount;

        if (amount >= 1) {
          clearInterval(this.volumeFadeTimer);
          this.volumeFadeTimer = null;
          track.volume = targetVolume;
        }
      }, interval);
    },
  };

  SoundDirector.init();

  // Remember whether music was actually playing before the invitation was
  // backgrounded, then resume that same track when the guest returns.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      SoundDirector.rememberPlaybackBeforeHide();
    } else {
      SoundDirector.resumeAfterReturn();
    }
  });

  window.addEventListener("pagehide", () => {
    SoundDirector.rememberPlaybackBeforeHide();
  });

  window.addEventListener("pageshow", () => {
    if (!document.hidden) {
      SoundDirector.resumeAfterReturn();
    }
  });

  function startBackgroundMusic() {
    SoundDirector.play("act1");
  }

  musicToggle.addEventListener("click", () => {
    SoundDirector.toggleMute();
  });


  /* ========= Mahjong Audio ========= */

  const mahjongSounds = {
    draw: new Audio("audio/mahjong_tile_draw_2.mp3"),
    pong: new Audio("audio/pong_mahjong_2.mp3"),
    hu: new Audio("audio/hu_mahjong_2.mp3"),
    yidong: new Audio("audio/yidong_mahjong_2.mp3"),
    fachai_receive: new Audio("audio/fachai_mahjong_receive.mp3"),
    fachai_give: new Audio("audio/fachai_mahjong_give.mp3"),
    hongzhong_receive: new Audio("audio/hongzhong_mahjong_receive.mp3"),
    hongzhong_give: new Audio("audio/hongzhong_mahjong_give.mp3")
  };

  function unlockExtraAudio() {
    const audioToUnlock = [
      SoundDirector.tracks.act2,
      SoundDirector.tracks.act3,

      storySounds.opening_note,
      storySounds.paper_wave,

      ...Object.values(mahjongSounds)
    ];

    audioToUnlock.forEach(audio => {
      const originalVolume = audio.volume;

      audio.volume = 0;
      audio.preload = "auto";
      audio.load();

      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = originalVolume;
          })
          .catch(error => {
            audio.volume = originalVolume;
            console.warn("Could not unlock audio:", audio.src, error);
          });
      }
    });
  }

  function playMahjongSound(type) {
    const sound = mahjongSounds[type];
    if (!sound) return;

    sound.pause();
    sound.currentTime = 0;
    sound.volume = 0.55;

    sound.play().catch(() => {});
  }

  function setupAdventureCarousel(section) {
    const carousel = section.querySelector(
      ".adventure-carousel"
    );

    const card = section.querySelector(
      ".adventure-carousel-card"
    );

    if (!carousel || !card) return;

    const originalSlides = [
      ...carousel.querySelectorAll(".adventure-slide")
    ];

    if (originalSlides.length < 2) return;

    const beforeFragment =
      document.createDocumentFragment();

    const afterFragment =
      document.createDocumentFragment();

    originalSlides.forEach(slide => {
      beforeFragment.appendChild(
        slide.cloneNode(true)
      );

      afterFragment.appendChild(
        slide.cloneNode(true)
      );
    });

    carousel.prepend(beforeFragment);
    carousel.append(afterFragment);

    const originalCount = originalSlides.length;

    let animationFrame = null;
    let lastTime = null;
    let lastActiveUpdate = 0;
    let resumeTimer = null;

    let isPaused = false;
    let isDragging = false;
    let isCarouselVisible = true;

    let dragStartX = 0;
    let dragStartScrollLeft = 0;

    let cycleWidth = 0;
    let firstSetPosition = 0;
    let middleSetPosition = 0;
    let thirdSetPosition = 0;

    let autoScrollPosition = 0;

    const isMobile = window.matchMedia(
      "(max-width: 768px)"
    ).matches;

    const speed = isMobile
      ? 16
      : 24;

    const activeUpdateInterval = isMobile
      ? 220
      : 120;

    const carouselObserver = new IntersectionObserver(
      entries => {
        isCarouselVisible = entries[0].isIntersecting;

        /*
          Prevent a large time jump when returning
          to the carousel after it was off-screen.
        */
        if (isCarouselVisible) {
          lastTime = null;
        }
      },
      {
        threshold: 0.05
      }
    );

    carouselObserver.observe(card);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isPaused = true;
        lastTime = null;
      } else {
        lastTime = null;
        isPaused = false;
      }
    });

    function getCenteredPosition(slide) {
      return (
        slide.offsetLeft -
        (carousel.clientWidth - slide.offsetWidth) / 2
      );
    }

    function measureCarousel(preserveCurrentPosition = false) {
      const allSlides = [
        ...carousel.querySelectorAll(".adventure-slide")
      ];

      const firstSetFirstSlide = allSlides[0];
      const middleSetFirstSlide = allSlides[originalCount];
      const thirdSetFirstSlide = allSlides[originalCount * 2];

      if (
        !firstSetFirstSlide ||
        !middleSetFirstSlide ||
        !thirdSetFirstSlide
      ) {
        return;
      }

      firstSetPosition = getCenteredPosition(firstSetFirstSlide);
      middleSetPosition = getCenteredPosition(middleSetFirstSlide);
      thirdSetPosition = getCenteredPosition(thirdSetFirstSlide);

      /*
        Exact distance between identical sets.

        This automatically includes slide width and gap,
        while avoiding errors from carousel side padding.
      */
      cycleWidth = middleSetPosition - firstSetPosition;

      if (!preserveCurrentPosition) {
        autoScrollPosition = middleSetPosition;
        carousel.scrollLeft = autoScrollPosition;
      } else {
        autoScrollPosition = carousel.scrollLeft;
        keepInsideInfiniteLoop();
      }
    }

    function keepInsideInfiniteLoop() {
      if (!cycleWidth) return;

      /*
        Entered the third copy:
        move backward by exactly one identical cycle.
      */
      if (autoScrollPosition >= thirdSetPosition) {
        autoScrollPosition -= cycleWidth;
        carousel.scrollLeft = autoScrollPosition;
        return;
      }

      /*
        Entered the first copy:
        move forward by exactly one identical cycle.
      */
      if (autoScrollPosition <= firstSetPosition) {
        autoScrollPosition += cycleWidth;
        carousel.scrollLeft = autoScrollPosition;
      }
    }

    function updateActiveSlide() {
      const allSlides = [
        ...carousel.querySelectorAll(".adventure-slide")
      ];

      const carouselRect = carousel.getBoundingClientRect();
      const carouselCenter =
        carouselRect.left + carouselRect.width / 2;

      let closestSlide = null;
      let closestDistance = Infinity;

      allSlides.forEach(slide => {
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const distance = Math.abs(
          carouselCenter - slideCenter
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          closestSlide = slide;
        }
      });

      allSlides.forEach(slide => {
        slide.classList.toggle(
          "is-active",
          slide === closestSlide
        );
      });
    }

    function animate(currentTime) {
      if (lastTime === null) {
        lastTime = currentTime;
      }

      const elapsedSeconds = Math.min(
        (currentTime - lastTime) / 1000,
        0.05
      );

      lastTime = currentTime;

      if (
        isCarouselVisible &&
        !isPaused &&
        !isDragging
      ) {
        autoScrollPosition += speed * elapsedSeconds;
        carousel.scrollLeft = autoScrollPosition;

        keepInsideInfiniteLoop();
      }

      if (
        isCarouselVisible &&
        currentTime - lastActiveUpdate >= activeUpdateInterval
      ) {
        updateActiveSlide();
        lastActiveUpdate = currentTime;
      }
      animationFrame = requestAnimationFrame(animate);
    }

    function pauseCarousel() {
      isPaused = true;

      if (resumeTimer) {
        clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    }

    function resumeCarouselLater() {
      if (resumeTimer) {
        clearTimeout(resumeTimer);
      }

      resumeTimer = setTimeout(() => {
        autoScrollPosition = carousel.scrollLeft;
        keepInsideInfiniteLoop();

        lastTime = null;
        isPaused = false;
      }, 3000);
    }

    /*
      Desktop mouse dragging.

      Phone swiping remains native because this only responds
      to an actual mouse pointer.
    */

    carousel.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse") return;

      isDragging = true;
      pauseCarousel();

      dragStartX = event.clientX;
      dragStartScrollLeft = carousel.scrollLeft;

      carousel.classList.add("is-dragging");
      carousel.setPointerCapture(event.pointerId);
    });

    carousel.addEventListener("pointermove", event => {
      if (
        event.pointerType !== "mouse" ||
        !isDragging
      ) {
        return;
      }

      const movement = event.clientX - dragStartX;

      autoScrollPosition =
        dragStartScrollLeft - movement;

      carousel.scrollLeft = autoScrollPosition;
      keepInsideInfiniteLoop();
    });

    function finishDragging(event) {
      if (
        event.pointerType !== "mouse" ||
        !isDragging
      ) {
        return;
      }

      isDragging = false;
      carousel.classList.remove("is-dragging");

      if (carousel.hasPointerCapture(event.pointerId)) {
        carousel.releasePointerCapture(event.pointerId);
      }

      autoScrollPosition = carousel.scrollLeft;
      keepInsideInfiniteLoop();
      updateActiveSlide();

      resumeCarouselLater();
    }

    carousel.addEventListener("pointerup", finishDragging);
    carousel.addEventListener("pointercancel", finishDragging);

    /*
      Native phone swiping
    */

    carousel.addEventListener(
      "touchstart",
      () => {
        pauseCarousel();
      },
      { passive: true }
    );

    carousel.addEventListener(
      "touchend",
      () => {
        autoScrollPosition = carousel.scrollLeft;
        keepInsideInfiniteLoop();
        updateActiveSlide();

        resumeCarouselLater();
      },
      { passive: true }
    );

    carousel.addEventListener(
      "touchcancel",
      () => {
        autoScrollPosition = carousel.scrollLeft;
        keepInsideInfiniteLoop();

        resumeCarouselLater();
      },
      { passive: true }
    );

    /*
      Keep the floating-point position synchronized while the
      user performs native scrolling.
    */

    carousel.addEventListener(
      "scroll",
      () => {
        if (isPaused || isDragging) {
          autoScrollPosition = carousel.scrollLeft;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      measureCarousel(true);
      updateActiveSlide();
    });

    /*
      Wait for layout and images before measuring.
    */

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        measureCarousel(false);
        updateActiveSlide();

        animationFrame =
          requestAnimationFrame(animate);
      });
    });
  }

  /* ============================== */

  function setupMahjongGame(section) {
    const hand = section.querySelector("#mahjongHand");
    const tableTile = section.querySelector("#tableTile");

    const pongBtn = section.querySelector("#pongBtn");
    const passBtn = section.querySelector("#passBtn");
    const choiceRow = section.querySelector("#mahjongChoiceRow");

    const dealBtn = section.querySelector("#dealBtn");
    const instruction = section.querySelector("#mahjongInstruction");

    if (
      !hand ||
      !tableTile ||
      !pongBtn ||
      !passBtn ||
      !choiceRow ||
      !dealBtn ||
      !instruction
    ) {
      console.error("Mahjong game elements are missing.");
      return;
    }

    let handTiles = [];
    let phase = "deal";
    const mahjongTileImages = {
      "🀇": {
        src: "images/mahjong/1wan.png",
        alt: "One Character"
      },

      "🀈": {
        src: "images/mahjong/2wan.png",
        alt: "Two Character"
      },

      "🀉": {
        src: "images/mahjong/3wan.png",
        alt: "Three Character"
      },

      "🀊": {
        src: "images/mahjong/4wan.png",
        alt: "Four Character"
      },

      "🀋": {
        src: "images/mahjong/5wan.png",
        alt: "Five Character"
      },

      "🀌": {
        src: "images/mahjong/6wan.png",
        alt: "Six Character"
      },

      "🀍": {
        src: "images/mahjong/7wan.png",
        alt: "Seven Character"
      },

      "🀎": {
        src: "images/mahjong/8wan.png",
        alt: "Eight Character"
      },

      "🀏": {
        src: "images/mahjong/9wan.png",
        alt: "Nine Character"
      },

      "🀙": {
        src: "images/mahjong/1dong.png",
        alt: "One Circle"
      },

      "🀅": {
        src: "images/mahjong/fachai.png",
        alt: "Green Dragon"
      },

      "🀄": {
        src: "images/mahjong/hongzhong.png",
        alt: "Red Dragon"
      }
    };

    function createMahjongTileImage(tile) {
      const tileData = mahjongTileImages[tile];

      if (!tileData) {
        console.warn("Missing Mahjong tile image:", tile);
        return "";
      }

      return `
        <img
          class="mahjong-tile-image"
          src="${tileData.src}"
          alt="${tileData.alt}"
          draggable="false"
        >
      `;
    }

    const tileOrder = ["🀇","🀈","🀉","🀊","🀋","🀌","🀍","🀎","🀏","🀙","🀅","🀄"];

    function sortHand() {
      handTiles.sort((a, b) => tileOrder.indexOf(a) - tileOrder.indexOf(b));
    }
    
    function dealStartingHand() {
    phase = "dealing";

    dealBtn.style.display = "none";
    instruction.textContent = "";
    playMahjongSound("draw");
    handTiles = [];

    const startingTiles = ["🀇","🀈","🀉","🀊","🀋","🀌","🀍","🀎","🀏","🀙","🀙","🀅","🀄"];

    startingTiles.forEach((tile, index) => {
      setTimeout(() => {
        handTiles.push(tile);
        renderHand();

        const latestTile = hand.querySelector(".mahjong-tile:last-child");
        latestTile.classList.add("dealt");

        if (index === startingTiles.length - 1) {
            const drawSound = mahjongSounds.draw;

            drawSound.pause();
            drawSound.currentTime = 0;
        }

      }, index * 115);
    });

    setTimeout(() => {
      tableTile.innerHTML = createMahjongTileImage("🀙");
      tableTile.classList.add("reveal-winning", "glow");

      instruction.textContent = "Yi Dong.";
      playMahjongSound("yidong");
      
      setTimeout(() => {
          instruction.textContent = "Yi Dong.";
      }, 120);
      
    setTimeout(() => {
      tableTile.classList.remove("reveal-winning");
      instruction.textContent = "What will you do?";

      phase = "pong";

      passBtn.classList.remove("pass-shake");
      passBtn.blur();
      pongBtn.blur();

      choiceRow.style.display = "flex";
    }, 900);

    }, startingTiles.length * 115 + 1050);
  }

    function renderHand() {
      sortHand();

      hand.innerHTML = handTiles.map(tile => `
        <button
          class="mahjong-tile ${
            phase === "discard"
              ? "discard-choice"
              : ""
          }"
          data-tile="${tile}"
          type="button"
          aria-label="${mahjongTileImages[tile]?.alt || "Mahjong tile"}"
        >
          ${createMahjongTileImage(tile)}
        </button>
      `).join("");

      if (phase === "discard") {
        hand.querySelectorAll(".mahjong-tile").forEach(btn => {
          btn.addEventListener("click", () => {
            const selectedTile = btn.dataset.tile;

            if (
              selectedTile === "🀅" ||
              selectedTile === "🀄"
            ) {
              discardTile(selectedTile);
            } else {
              rejectDiscard(btn);
            }
          });
        });
      }
    }

    function rejectDiscard(tileButton) {
      if (phase !== "discard") return;

      tileButton.classList.remove("wrong-discard");

      // Forces the animation to restart on repeated taps.
      void tileButton.offsetWidth;

      tileButton.classList.add("wrong-discard");

      instruction.textContent = "Now discard one tile:";

      if (navigator.vibrate) {
        navigator.vibrate([35, 30, 35]);
      }

      setTimeout(() => {
        tileButton.classList.remove("wrong-discard");
      }, 520);
    }

    function discardTile(tile) {
      if (phase !== "discard") return;

      phase = "revealing";

      if (tile === "🀅") {
        playMahjongSound("fachai_give");
      } else if (tile === "🀄") {
        playMahjongSound("hongzhong_give");
      }
      const indexToRemove = handTiles.indexOf(tile);
      if (indexToRemove !== -1) {
        handTiles.splice(indexToRemove, 1);
      }

      renderHand();

      const discardArea = document.createElement("div");
      discardArea.className = "mahjong-discard-area";
      discardArea.innerHTML = `
        <div
          class="mahjong-discarded-tile"
          aria-label="${mahjongTileImages[tile]?.alt || "Discarded Mahjong tile"}"
        >
          ${createMahjongTileImage(tile)}
        </div>
      `;

      hand.after(discardArea);

      instruction.textContent = "";

      setTimeout(() => {
        const winningTile = tile === "🀄" ? "🀅" : "🀄";

        tableTile.innerHTML = createMahjongTileImage(winningTile);
        tableTile.classList.add("glow", "reveal-winning");
        tableTile.dataset.winningTile = winningTile;


        if (winningTile === "🀅") {
            playMahjongSound("fachai_receive");
        } else {
            playMahjongSound("hongzhong_receive");
        }      

      setTimeout(() => {
        phase = "hu";

      pongBtn.textContent = "HU!";
      passBtn.style.display = "none";
      choiceRow.style.display = "flex";

      instruction.textContent = "The winning tile is here. Tap HU.";
        tableTile.classList.remove("reveal-winning");
      }, 850);
      }, 900);
    }

  function resetMahjongGame() {
    handTiles = [];
    phase = "deal";

    hand.classList.remove("winning-hand");

    const oldDiscardArea = section.querySelector(".mahjong-discard-area");
    if (oldDiscardArea) oldDiscardArea.remove();

    tableTile.textContent = "";
    tableTile.className = "table-tile";

    pongBtn.textContent = "PONG!";
    passBtn.style.display = "";
    choiceRow.style.display = "none";

    dealBtn.style.display = "inline-block";
    instruction.textContent = "Tap Deal to begin.";

    renderHand();
  }

  dealBtn.addEventListener("click", () => {
    if (phase !== "deal") return;
    dealStartingHand();
  });

  pongBtn.addEventListener("click", () => {
    if (phase === "pong") {
      playMahjongSound("pong");

      choiceRow.style.display = "none";
      instruction.textContent = "";

      tableTile.classList.add("fly-away");

      setTimeout(() => {
        handTiles.push("🀙");
        phase = "discard";

        tableTile.textContent = "";
        tableTile.classList.remove("fly-away");

        renderHand();

        const newTile = [...hand.querySelectorAll(".mahjong-tile")]
          .find(tile => tile.dataset.tile === "🀙");
        if (newTile) {
          newTile.classList.add("dealt");
        }

        instruction.innerHTML = `Now discard one tile`;
      }, 650);
    }

    else if (phase === "hu") {
      playMahjongSound("hu");

      const winningTile = tableTile.dataset.winningTile;

      tableTile.classList.add("fly-away");

      setTimeout(() => {
        handTiles.push(winningTile);
        phase = "won";

        tableTile.textContent = "";
        tableTile.classList.remove("glow", "reveal-winning", "fly-away");

        renderHand();

        hand.classList.add("winning-hand");

        choiceRow.style.display = "none";

        instruction.innerHTML = `
          <strong>HU!</strong><br><br>
          Just like all those little games we played together...
          somehow, we always found our way to win.
          <br><br>
          <button class="mahjong-replay" id="mahjongReplayBtn">Play again?</button>
        `;

        const replayBtn = section.querySelector("#mahjongReplayBtn");

        replayBtn.addEventListener("click", () => {
          resetMahjongGame();
        });
      }, 650);

    }
  });

  passBtn.addEventListener("click", () => {
    if (phase !== "pong") return;

    instruction.innerHTML = `
      Bek, itu ada yang bisa <strong>PONG</strong>, kok malah milih PASS. 😗
    `;

    passBtn.classList.remove("pass-shake");

    // Restart the animation even after repeated taps.
    void passBtn.offsetWidth;

    passBtn.classList.add("pass-shake");

    if (navigator.vibrate) {
      navigator.vibrate([30, 35, 30]);
    }
  });
    renderHand();
  }

  setupDustEngine();
  startInvitationGate();


/* ==========================================
   ALBERT & NOVIA — CINEMATIC JOURNEY LIGHTBOX
   Click to enlarge, smooth photo transitions,
   keyboard navigation and mobile swipe
   ========================================== */

(function () {
  function setupJourneyLightbox() {
    // Prevent duplicate viewers if this setup is ever called again.
    if (document.querySelector(".journey-lightbox")) return;

    const lightbox = document.createElement("div");
    lightbox.className = "journey-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Wedding photo gallery");
    lightbox.setAttribute("aria-hidden", "true");

    lightbox.innerHTML = `
      <button class="journey-lightbox-close" type="button" aria-label="Close photo viewer">&times;</button>
      <button class="journey-lightbox-prev" type="button" aria-label="Previous photo">&#10094;</button>

      <div class="journey-lightbox-content">
        <div class="journey-lightbox-counter" aria-live="polite"></div>
        <img class="journey-lightbox-image" src="" alt="" draggable="false">
      </div>

      <button class="journey-lightbox-next" type="button" aria-label="Next photo">&#10095;</button>

      <div class="journey-lightbox-hint">Use arrows or swipe to explore</div>
    `;

    document.body.appendChild(lightbox);

    const viewerImage = lightbox.querySelector(".journey-lightbox-image");
    const counter = lightbox.querySelector(".journey-lightbox-counter");
    const closeButton = lightbox.querySelector(".journey-lightbox-close");
    const prevButton = lightbox.querySelector(".journey-lightbox-prev");
    const nextButton = lightbox.querySelector(".journey-lightbox-next");
    const content = lightbox.querySelector(".journey-lightbox-content");

    let photos = [];
    let currentIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let previousOverflow = "";
    let opener = null;
    let photoChangeTimer = null;

    function updateCounter() {
      const current = String(currentIndex + 1).padStart(2, "0");
      const total = String(photos.length).padStart(2, "0");
      counter.textContent = `${current} — ${total}`;
    }

    function updateNavigation() {
      const disabled = photos.length < 2;
      prevButton.disabled = disabled;
      nextButton.disabled = disabled;
    }

    function showPhoto(index, animate = false) {
      if (!photos.length) return;

      currentIndex = (index + photos.length) % photos.length;
      const selectedPhoto = photos[currentIndex];

      // Cancel an unfinished transition if the user navigates quickly.
      if (photoChangeTimer !== null) {
        window.clearTimeout(photoChangeTimer);
        photoChangeTimer = null;
      }

      updateCounter();
      updateNavigation();

      const updateImage = () => {
        viewerImage.src = selectedPhoto.dataset.fullSrc || selectedPhoto.currentSrc || selectedPhoto.src;
        viewerImage.alt = selectedPhoto.alt || "Albert and Novia wedding photo";
      };

      if (animate && lightbox.classList.contains("is-open")) {
        viewerImage.classList.add("is-changing");

        photoChangeTimer = window.setTimeout(() => {
          updateImage();
          // Two animation frames allow the new image source to be applied
          // before the dissolve-in transition begins.
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              viewerImage.classList.remove("is-changing");
              photoChangeTimer = null;
            });
          });
        }, window.matchMedia("(max-width: 600px)").matches ? 45 : 90);
      } else {
        viewerImage.classList.remove("is-changing");
        updateImage();
      }
    }

    function openViewer(clickedImage) {
      photos = Array.from(
        document.querySelectorAll(".journey-collage .journey-photo img")
      );

      currentIndex = photos.indexOf(clickedImage);
      if (currentIndex < 0) return;

      opener = clickedImage;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      showPhoto(currentIndex, false);
      lightbox.setAttribute("aria-hidden", "false");
      lightbox.classList.add("is-open");
      closeButton.focus({ preventScroll: true });
    }

    function closeViewer() {
      if (!lightbox.classList.contains("is-open")) return;

      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = previousOverflow;

      if (photoChangeTimer !== null) {
        window.clearTimeout(photoChangeTimer);
        photoChangeTimer = null;
      }

      viewerImage.classList.remove("is-changing");
      viewerImage.removeAttribute("src");

      if (opener && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
      opener = null;
    }

    function previousPhoto() {
      showPhoto(currentIndex - 1, true);
    }

    function nextPhoto() {
      showPhoto(currentIndex + 1, true);
    }

    // Open the viewer when any journey collage photo is clicked.
    document.addEventListener("click", function (event) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const clickedImage = target.closest(
        ".journey-collage .journey-photo img"
      );

      if (clickedImage) openViewer(clickedImage);
    });

    closeButton.addEventListener("click", closeViewer);
    prevButton.addEventListener("click", previousPhoto);
    nextButton.addEventListener("click", nextPhoto);

    // Clicking the dark backdrop closes the viewer; clicks on the image do not.
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeViewer();
    });

    // Keyboard controls: Escape closes; left/right arrows change photos.
    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeViewer();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        previousPhoto();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        nextPhoto();
      }
    });

    // Mobile swipe navigation.
    content.addEventListener("touchstart", function (event) {
      if (!event.changedTouches.length) return;
      touchStartX = event.changedTouches[0].screenX;
      touchStartY = event.changedTouches[0].screenY;
    }, { passive: true });

    content.addEventListener("touchend", function (event) {
      if (!event.changedTouches.length) return;

      const differenceX = event.changedTouches[0].screenX - touchStartX;
      const differenceY = event.changedTouches[0].screenY - touchStartY;

      if (Math.abs(differenceX) > 45 &&
          Math.abs(differenceX) > Math.abs(differenceY)) {
        if (differenceX < 0) nextPhoto();
        else previousPhoto();
      }
    }, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupJourneyLightbox);
  } else {
    setupJourneyLightbox();
  }
})();


/* ==========================================
   SCROLL-REVEAL ANIMATION — JOURNEY GALLERY
   ========================================== */

(function () {
  function setupJourneyReveal() {
    const gallerySelector = ".journey-collage";
    const photoSelector = ".journey-photo";

    // Fallback for older browsers
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(
        `${gallerySelector} ${photoSelector}`
      ).forEach(photo => photo.classList.add("photo-visible"));
      return;
    }


    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Photo enters the screen
          entry.target.classList.add("photo-visible");
        } else {
          // Photo leaves the screen
          entry.target.classList.remove("photo-visible");
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -45px 0px"
    });

    function observePhotos() {
      document.querySelectorAll(
        `${gallerySelector} ${photoSelector}:not([data-reveal-ready])`
      ).forEach((photo, index) => {
        photo.dataset.revealReady = "true";

        // Small stagger, capped so large galleries don't feel slow
        photo.style.setProperty(
          "--reveal-delay",
          `${Math.min(index % 5, 4) * 65}ms`
        );

        observer.observe(photo);
      });
    }

    // Initial gallery
    observePhotos();

    // Also detect gallery photos inserted later by the scene system
    const mutationObserver = new MutationObserver(observePhotos);

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupJourneyReveal);
  } else {
    setupJourneyReveal();
  }
})();



/* ==================================================
   VERSION 3 — CINEMATIC AMBIENT CONTROLLER
   Subtle mouse-following light and scroll parallax
================================================== */

(function setupVersion3CinematicAmbient() {
  const root = document.documentElement;
  const dustLayer = document.getElementById("dustLayer");

  if (!dustLayer || dustLayer.dataset.version3Ready === "true") {
    return;
  }

  dustLayer.dataset.version3Ready = "true";

  const desktopPointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  let pointerFrame = null;
  let scrollFrame = null;

  // Default warm light position
  root.style.setProperty("--cinematic-x", "50%");
  root.style.setProperty("--cinematic-y", "35%");
  root.style.setProperty("--cinematic-shift", "0px");

  // Gentle light follows the mouse on desktop
  if (desktopPointer) {
    window.addEventListener("pointermove", (event) => {
      if (pointerFrame) {
        cancelAnimationFrame(pointerFrame);
      }

      pointerFrame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth) * 100;
        const y = (event.clientY / window.innerHeight) * 100;

        root.style.setProperty(
          "--cinematic-x",
          `${x.toFixed(2)}%`
        );

        root.style.setProperty(
          "--cinematic-y",
          `${y.toFixed(2)}%`
        );

        pointerFrame = null;
      });
    }, { passive: true });
  }

  // Background glow moves slightly as guests scroll
  function updateCinematicScroll() {
    if (scrollFrame) return;

    scrollFrame = requestAnimationFrame(() => {
      const shift = Math.min(window.scrollY * 0.018, 22);

      root.style.setProperty(
        "--cinematic-shift",
        `${-shift.toFixed(2)}px`
      );

      scrollFrame = null;
    });
  }

  window.addEventListener(
    "scroll",
    updateCinematicScroll,
    { passive: true }
  );

  updateCinematicScroll();

})();


/* =========================================
   VERSION 3.1 — WEDDING COUNTDOWN
========================================= */

(function setupWeddingCountdown() {
  const weddingDate = new Date(
    "2027-01-11T18:30:00+07:00"
  ).getTime();

  function updateCountdown() {
    const countdown = document.getElementById(
      "weddingCountdown"
    );

    if (!countdown) return;

    const distance = Math.max(
      0,
      weddingDate - Date.now()
    );

    const days = Math.floor(
      distance / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
      (distance / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
      (distance / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
      (distance / 1000) % 60
    );

    const values = {
      countdownDays: days,
      countdownHours: hours,
      countdownMinutes: minutes,
      countdownSeconds: seconds
    };

    Object.entries(values).forEach(([id, value]) => {
      const element = document.getElementById(id);

      if (element) {
        element.textContent = String(value).padStart(2, "0");
      }
    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
