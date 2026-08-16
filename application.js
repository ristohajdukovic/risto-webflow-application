(function () {
  "use strict";

  var SELECTORS = {
    page: ".app-page",
    scene: ".app-scene",
    sceneImage: ".app-scene-image",
    objectControl: "[data-object]",
    objectReaction: "[data-object-reaction]",
    dialog: "[data-dialog]",
    dialogOpen: "[data-dialog-open]",
    dialogClose: "[data-dialog-close]",
    dialogBackdrop: ".app-dialog-backdrop",
    dialogPanel: ".app-dialog-panel",
    dialogScroll: ".app-dialog-scroll",
    typewriter: "[data-typewriter-text]",
    prefillSubject: "[data-prefill-subject]",
    contactSubject: "[data-contact-subject]",
    contactForm: "[data-contact-form]",
    contactSubmit: "[data-contact-submit]",
    contactSuccess: "[data-contact-success]",
    contactError: "[data-contact-error]",
    soundToggle: "[data-sound-toggle]",
    loader: "[data-loader]",
    loaderProgress: ".app-loader-progress",
    loaderProgressbar: ".app-loader-line[role='progressbar']",
    loaderStatus: "[data-loader-status]",
    loaderValue: "[data-loader-value]",
    loaderSkip: "[data-loader-skip]"
  };

  var BEHAVIOR_CONTROL_SELECTOR = [
    SELECTORS.dialogOpen,
    SELECTORS.dialogClose,
    SELECTORS.soundToggle
  ].join(",");

  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[contenteditable='true']",
    "[role='button']",
    "[tabindex]:not([tabindex='-1'])"
  ].join(",");

  var SOUND_STORAGE_KEY = "app-sound-enabled";
  var VISIT_STORAGE_KEY = "app-case-file-seen-v2";
  var FIRST_VISIT_FALLBACK_MS = 3200;
  var REPEAT_VISIT_FALLBACK_MS = 650;

  var DIALOG_MOTION = {
    letter: { x: 0, y: 34, scale: 0.93, rotate: -0.7, rotateX: 0 },
    cv: { x: -30, y: 16, scale: 0.95, rotate: -0.45, rotateX: 0 },
    portfolio: { x: 0, y: 42, scale: 0.94, rotate: 0.35, rotateX: -7 },
    contact: { x: 32, y: 0, scale: 0.96, rotate: 0.35, rotateX: 0 },
    info: { x: 0, y: -22, scale: 0.98, rotate: 0, rotateX: 0 }
  };

  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    callback();
  }

  function isNativeButton(element) {
    if (!element) {
      return false;
    }
    var tagName = element.tagName.toLowerCase();
    var inputType = element.getAttribute("type") || "";
    return tagName === "button" ||
      (tagName === "input" && /^(button|submit|reset)$/i.test(inputType));
  }

  function focusElement(element) {
    if (!element || typeof element.focus !== "function") {
      return;
    }
    try {
      element.focus({ preventScroll: true });
    } catch (error) {
      element.focus();
    }
  }

  function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
  }

  function wait(duration) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, Math.max(0, duration));
    });
  }

  function init() {
    if (document.documentElement.getAttribute("data-app-js-initialized") === "true") {
      return;
    }
    document.documentElement.setAttribute("data-app-js-initialized", "true");

    var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reducedMotion = Boolean(motionQuery && motionQuery.matches);
    var page = document.querySelector(SELECTORS.page);
    var scene = document.querySelector(SELECTORS.scene);
    var dialogs = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.dialog));
    var dialogTriggers = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.dialogOpen));
    var objectControls = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.objectControl));
    var objectReactions = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.objectReaction));
    var soundControls = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.soundToggle));
    var ambienceAudio = document.getElementById("app-ambience-audio");
    var staticAudio = document.getElementById("app-static-audio");
    var telephoneAudio = document.getElementById("app-telephone-audio");
    var contactForm = document.querySelector(SELECTORS.contactForm);
    var contactSubmit = document.querySelector(SELECTORS.contactSubmit);
    var contactSuccess = document.querySelector(SELECTORS.contactSuccess);
    var contactError = document.querySelector(SELECTORS.contactError);
    var backgroundRegions = Array.prototype.slice.call(document.querySelectorAll(".app-topbar, .app-scene, .app-mobile-dock"));
    var typewriterHasRun = new WeakSet();
    var originalTypewriterText = new WeakMap();
    var activeDialog = null;
    var activeTrigger = null;
    var returnFocusElement = null;
    var dialogPhase = "closed";
    var transitionSequence = 0;
    var soundEnabled = readSoundPreference();
    var soundStartedOnPage = false;
    var pausedForVisibility = false;
    var staticStopTimer = 0;
    var restoredSoundArmed = false;

    function readSessionFlag(key) {
      try {
        return window.sessionStorage.getItem(key) === "true";
      } catch (error) {
        return false;
      }
    }

    function writeSessionFlag(key, value) {
      try {
        window.sessionStorage.setItem(key, String(Boolean(value)));
      } catch (error) {
        /* Storage can be unavailable in privacy-restricted contexts. */
      }
    }

    function readSoundPreference() {
      return readSessionFlag(SOUND_STORAGE_KEY);
    }

    function saveSoundPreference(enabled) {
      writeSessionFlag(SOUND_STORAGE_KEY, enabled);
    }

    function hasAudioSource(audio) {
      return Boolean(
        audio &&
        (audio.currentSrc || audio.getAttribute("src") || audio.querySelector("source[src]"))
      );
    }

    function playAudio(audio) {
      if (!hasAudioSource(audio)) {
        return Promise.resolve(false);
      }
      try {
        var result = audio.play();
        if (result && typeof result.then === "function") {
          return result.then(function () {
            return true;
          }).catch(function () {
            return false;
          });
        }
        return Promise.resolve(true);
      } catch (error) {
        return Promise.resolve(false);
      }
    }

    function pauseAudio(audio, reset) {
      if (!audio) {
        return;
      }
      try {
        audio.pause();
        if (reset) {
          audio.currentTime = 0;
        }
      } catch (error) {
        /* Missing or unloaded media must never interrupt the page. */
      }
    }

    function replaceVisibleControlText(control, label) {
      var explicitLabel = control.querySelector("[data-sound-label], .app-sound-label");
      if (explicitLabel) {
        explicitLabel.textContent = label;
        return;
      }

      var walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
      var textNode = null;
      while (walker.nextNode()) {
        if (walker.currentNode.nodeValue.trim()) {
          textNode = walker.currentNode;
        }
      }
      if (textNode) {
        var leadingSpace = /^\s/.test(textNode.nodeValue) ? " " : "";
        var trailingSpace = /\s$/.test(textNode.nodeValue) ? " " : "";
        textNode.nodeValue = leadingSpace + label + trailingSpace;
        return;
      }

      var generatedLabel = document.createElement("span");
      generatedLabel.className = "app-sound-label";
      generatedLabel.textContent = label;
      control.appendChild(generatedLabel);
    }

    function updateSoundControls() {
      var label = soundEnabled ? "SOUND ON" : "SOUND OFF";
      soundControls.forEach(function (control) {
        control.setAttribute("aria-pressed", String(soundEnabled));
        control.setAttribute("aria-label", soundEnabled ? "Turn ambience off" : "Turn ambience on");
        replaceVisibleControlText(control, label);
      });
    }

    function stopStaticSound() {
      if (staticStopTimer) {
        window.clearTimeout(staticStopTimer);
        staticStopTimer = 0;
      }
      pauseAudio(staticAudio, true);
    }

    function playStaticSoundBriefly(duration) {
      if (!soundEnabled) {
        return;
      }
      stopStaticSound();
      playAudio(staticAudio).then(function (started) {
        if (!started || !soundEnabled) {
          stopStaticSound();
          return;
        }
        staticStopTimer = window.setTimeout(stopStaticSound, duration || 260);
      });
    }

    function disarmRestoredSound() {
      restoredSoundArmed = false;
    }

    function startRestoredSound(event) {
      var target = event.target instanceof Element ? event.target : null;
      if (!soundEnabled || soundStartedOnPage) {
        disarmRestoredSound();
        return;
      }
      if (target && target.closest(SELECTORS.soundToggle)) {
        return;
      }
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") {
        return;
      }
      disarmRestoredSound();
      playAudio(ambienceAudio).then(function (started) {
        soundStartedOnPage = started;
      });
    }

    function armRestoredSound() {
      if (soundEnabled) {
        restoredSoundArmed = true;
      }
    }

    function setSound(enabled) {
      soundEnabled = enabled;
      saveSoundPreference(enabled);
      updateSoundControls();

      if (!enabled) {
        disarmRestoredSound();
        soundStartedOnPage = false;
        pausedForVisibility = false;
        pauseAudio(ambienceAudio, false);
        stopStaticSound();
        return;
      }

      disarmRestoredSound();
      playStaticSoundBriefly(320);
      playAudio(ambienceAudio).then(function (started) {
        soundStartedOnPage = started;
      });
    }

    function toggleSound(event) {
      event.preventDefault();
      setSound(!soundEnabled);
    }

    function playObjectSound(objectName) {
      if (!soundEnabled) {
        return;
      }
      if (objectName === "telephone") {
        pauseAudio(telephoneAudio, true);
        playAudio(telephoneAudio);
        return;
      }
      if (objectName === "typewriter") {
        playStaticSoundBriefly(180);
        return;
      }
      if (objectName === "portfolio") {
        playStaticSoundBriefly(240);
      }
    }

    function getDialog(name) {
      return dialogs.find(function (dialog) {
        return dialog.getAttribute("data-dialog") === name;
      }) || null;
    }

    function setDialogTriggerState(name, expanded, trigger) {
      dialogTriggers.forEach(function (candidate) {
        if (candidate.getAttribute("data-dialog-open") !== name) {
          return;
        }
        candidate.setAttribute("aria-expanded", String(Boolean(expanded && candidate === trigger)));
      });
    }

    function setBackgroundInert(isInert) {
      backgroundRegions.forEach(function (region) {
        if ("inert" in region) {
          region.inert = Boolean(isInert);
        }
      });
    }

    function isVisibleFocusable(element) {
      if (!(element instanceof HTMLElement) || element.hasAttribute("disabled")) {
        return false;
      }
      if (element.getAttribute("aria-hidden") === "true" || element.getAttribute("tabindex") === "-1") {
        return false;
      }
      var style = window.getComputedStyle(element);
      return style.display !== "none" &&
        style.visibility !== "hidden" &&
        element.getClientRects().length > 0;
    }

    function getFocusableControls(dialog) {
      return Array.prototype.slice.call(dialog.querySelectorAll(FOCUSABLE_SELECTOR))
        .filter(isVisibleFocusable);
    }

    function focusFirstControl(dialog) {
      var controls = getFocusableControls(dialog);
      var candidate = controls.find(function (control) {
        return control.matches(
          "[autofocus], input:not([type='hidden']), textarea, select, button:not([data-dialog-close])"
        );
      }) || controls.find(function (control) {
        return control.matches(SELECTORS.dialogClose);
      }) || controls[0] || null;
      var panel = dialog.querySelector(SELECTORS.dialogPanel);

      if (candidate) {
        focusElement(candidate);
        return;
      }
      if (!panel) {
        return;
      }
      if (!panel.hasAttribute("tabindex")) {
        panel.setAttribute("tabindex", "-1");
      }
      focusElement(panel);
    }

    function trapDialogFocus(event) {
      if (!activeDialog || event.key !== "Tab") {
        return;
      }
      var controls = getFocusableControls(activeDialog);
      if (!controls.length) {
        event.preventDefault();
        focusFirstControl(activeDialog);
        return;
      }

      var first = controls[0];
      var last = controls[controls.length - 1];
      var current = document.activeElement;
      if (!activeDialog.contains(current)) {
        event.preventDefault();
        focusElement(event.shiftKey ? last : first);
        return;
      }
      if (event.shiftKey && current === first) {
        event.preventDefault();
        focusElement(last);
        return;
      }
      if (!event.shiftKey && current === last) {
        event.preventDefault();
        focusElement(first);
      }
    }

    function runTypewriter(dialog) {
      var line = dialog.querySelector(SELECTORS.typewriter);
      if (!line || typewriterHasRun.has(line)) {
        return;
      }

      typewriterHasRun.add(line);
      var text = originalTypewriterText.get(line) || line.textContent || "";
      if (reducedMotion || !text) {
        line.textContent = text;
        return;
      }

      var index = 0;
      line.textContent = "";
      line.classList.add("app-typewriter-active");
      function typeNextCharacter() {
        index += 1;
        line.textContent = text.slice(0, index);
        if (index < text.length) {
          window.setTimeout(typeNextCharacter, 22);
          return;
        }
        line.classList.remove("app-typewriter-active");
      }
      typeNextCharacter();
    }

    function prefillContactSubject(trigger) {
      var subject = trigger.getAttribute("data-prefill-subject");
      var field = document.querySelector(SELECTORS.contactSubject);
      if (!subject || !field || typeof field.value !== "string" || field.value.trim()) {
        return;
      }
      field.value = subject;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function getContactFieldError(field) {
      var label = field.labels && field.labels.length ? field.labels[0].textContent.trim() : "This field";
      if (field.validity.valueMissing) {
        return label + " is required.";
      }
      if (field.validity.typeMismatch && field.type === "email") {
        return "Enter a valid email address.";
      }
      return field.validationMessage || "Check this field and try again.";
    }

    function setContactFieldError(field) {
      if (!field || !field.willValidate) {
        return;
      }
      var errorId = field.getAttribute("aria-describedby");
      var error = errorId ? document.getElementById(errorId) : null;
      field.setAttribute("aria-invalid", "true");
      if (error) {
        error.textContent = getContactFieldError(field);
        error.hidden = false;
      }
    }

    function clearContactFieldError(field) {
      if (!field || !field.willValidate) {
        return;
      }
      var errorId = field.getAttribute("aria-describedby");
      var error = errorId ? document.getElementById(errorId) : null;
      field.removeAttribute("aria-invalid");
      if (error) {
        error.textContent = "";
        error.hidden = true;
      }
    }

    function setContactStatus(message) {
      var status = document.getElementById("contact-form-status");
      if (!status) {
        return;
      }
      status.textContent = message || "";
      status.hidden = !message;
    }

    function handleContactInvalid(event) {
      var field = event.target;
      if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) {
        return;
      }
      setContactFieldError(field);
      setContactStatus("Please correct the marked fields before sending.");
    }

    function handleContactInput(event) {
      var field = event.target;
      if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) {
        return;
      }
      if (field.validity.valid) {
        clearContactFieldError(field);
      }
      if (contactError) {
        contactError.hidden = true;
      }
      var invalidField = contactForm && Array.prototype.find.call(contactForm.elements, function (element) {
        return element.willValidate && !element.validity.valid;
      });
      if (!invalidField) {
        setContactStatus("");
      }
    }

    async function handleContactSubmit(event) {
      event.preventDefault();
      if (!contactForm || contactForm.getAttribute("data-submit-state") === "submitting") {
        return;
      }
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      contactForm.setAttribute("data-submit-state", "submitting");
      if (contactSubmit) {
        contactSubmit.disabled = true;
        contactSubmit.textContent = "SENDING REPLY";
      }
      if (contactSuccess) {
        contactSuccess.hidden = true;
      }
      if (contactError) {
        contactError.hidden = true;
      }
      setContactStatus("Sending message to Netlify Forms.");

      try {
        var response = await window.fetch(contactForm.getAttribute("action") || "/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(new FormData(contactForm)).toString()
        });
        if (!response.ok) {
          throw new Error("Netlify Forms returned HTTP " + response.status + ".");
        }

        contactForm.reset();
        Array.prototype.forEach.call(contactForm.elements, clearContactFieldError);
        setContactStatus("");
        contactForm.hidden = true;
        if (contactSuccess) {
          contactSuccess.hidden = false;
          focusElement(contactSuccess);
        }
      } catch (error) {
        setContactStatus("");
        if (contactError) {
          contactError.hidden = false;
          focusElement(contactError);
        }
      } finally {
        contactForm.removeAttribute("data-submit-state");
        if (contactSubmit) {
          contactSubmit.disabled = false;
          contactSubmit.textContent = "SEND REPLY";
        }
      }
    }

    function initializeContactForm() {
      if (!contactForm) {
        return;
      }
      contactForm.addEventListener("submit", handleContactSubmit);
      contactForm.addEventListener("invalid", handleContactInvalid, true);
      contactForm.addEventListener("input", handleContactInput);
    }

    function animateElement(element, keyframes, options) {
      if (!element || reducedMotion || typeof element.animate !== "function") {
        return Promise.resolve();
      }
      var animation = element.animate(keyframes, options);
      return animation.finished.catch(function () {
        /* A newer application state is allowed to cancel an old animation. */
      }).then(function () {
        try {
          animation.cancel();
        } catch (error) {
          /* Already-cancelled animations need no cleanup. */
        }
      });
    }

    function getDialogGeometry(dialog, trigger) {
      var panel = dialog.querySelector(SELECTORS.dialogPanel);
      if (!panel) {
        return { x: 0, y: 0 };
      }
      var panelRect = panel.getBoundingClientRect();
      var triggerRect = trigger && trigger.isConnected ? trigger.getBoundingClientRect() : null;
      var triggerX = triggerRect ? triggerRect.left + triggerRect.width / 2 : window.innerWidth / 2;
      var triggerY = triggerRect ? triggerRect.top + triggerRect.height / 2 : window.innerHeight / 2;
      var originX = clamp(triggerX - panelRect.left, 0, panelRect.width);
      var originY = clamp(triggerY - panelRect.top, 0, panelRect.height);
      panel.style.setProperty("--app-dialog-origin-x", originX + "px");
      panel.style.setProperty("--app-dialog-origin-y", originY + "px");
      return {
        x: clamp((triggerX - window.innerWidth / 2) * 0.18, -120, 120),
        y: clamp((triggerY - window.innerHeight / 2) * 0.16, -80, 80)
      };
    }

    function animateDialog(dialog, opening, options) {
      var panel = dialog.querySelector(SELECTORS.dialogPanel);
      var backdrop = dialog.querySelector(SELECTORS.dialogBackdrop);
      var name = dialog.getAttribute("data-dialog") || "info";
      var motion = DIALOG_MOTION[name] || DIALOG_MOTION.info;
      var geometry = getDialogGeometry(dialog, options.trigger || activeTrigger);
      var x = motion.x + geometry.x;
      var y = motion.y + geometry.y;
      var entranceTransform = "translate3d(" + x + "px, " + y + "px, 0) " +
        "scale(" + motion.scale + ") rotate(" + motion.rotate + "deg) rotateX(" + motion.rotateX + "deg)";
      var exitTransform = "translate3d(" + (x * 0.42) + "px, " + (y * 0.42 + 8) + "px, 0) " +
        "scale(0.975) rotate(" + (motion.rotate * 0.45) + "deg) rotateX(" + (motion.rotateX * 0.35) + "deg)";
      var duration = opening ? 330 : (options.switching ? 150 : 210);
      var easing = opening ? "cubic-bezier(0.22, 1, 0.36, 1)" : "cubic-bezier(0.4, 0, 1, 1)";
      var currentPanelStyle = panel ? window.getComputedStyle(panel) : null;
      var currentBackdropStyle = backdrop ? window.getComputedStyle(backdrop) : null;
      var currentPanelTransform = currentPanelStyle && currentPanelStyle.transform !== "none" ?
        currentPanelStyle.transform : "translate3d(0, 0, 0) scale(1) rotate(0deg) rotateX(0deg)";
      var currentPanelOpacity = currentPanelStyle ? Number(currentPanelStyle.opacity) : 1;
      var currentBackdropOpacity = currentBackdropStyle ? Number(currentBackdropStyle.opacity) : 1;
      var panelFrames = opening ? [
        { opacity: 0, transform: entranceTransform },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1) rotate(0deg) rotateX(0deg)" }
      ] : [
        { opacity: currentPanelOpacity, transform: currentPanelTransform },
        { opacity: 0, transform: exitTransform }
      ];
      var backdropFrames = options.switching ? [
        { opacity: currentBackdropOpacity },
        { opacity: 0.94 }
      ] : (opening ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: currentBackdropOpacity }, { opacity: 0 }]);

      return Promise.all([
        animateElement(panel, panelFrames, { duration: duration, easing: easing, fill: "both" }),
        animateElement(backdrop, backdropFrames, { duration: duration, easing: "ease-out", fill: "both" })
      ]);
    }

    function hideDialog(dialog) {
      var name = dialog.getAttribute("data-dialog") || "";
      dialog.classList.remove("is-open", "is-opening", "is-closing");
      dialog.setAttribute("aria-hidden", "true");
      setDialogTriggerState(name, false, null);
    }

    function closeDialog(restoreFocus) {
      if (!activeDialog || dialogPhase === "closing") {
        return Promise.resolve();
      }

      var sequence = ++transitionSequence;
      var dialog = activeDialog;
      var focusTarget = returnFocusElement;
      dialogPhase = "closing";
      document.documentElement.setAttribute("data-dialog-state", "closing");
      dialog.classList.remove("is-opening");
      dialog.classList.add("is-closing");

      return animateDialog(dialog, false, { trigger: activeTrigger, switching: false }).then(function () {
        if (sequence !== transitionSequence) {
          return;
        }
        hideDialog(dialog);
        activeDialog = null;
        activeTrigger = null;
        returnFocusElement = null;
        dialogPhase = "closed";
        document.documentElement.setAttribute("data-dialog-state", "closed");
        document.body.classList.remove("app-dialog-open", "app-dialog-switching");
        setBackgroundInert(false);

        if (restoreFocus && focusTarget && focusTarget.isConnected) {
          window.requestAnimationFrame(function () {
            focusElement(focusTarget);
          });
        }
      });
    }

    function beginDialogOpen(dialog, trigger, sequence, focusTarget, switching) {
      var name = dialog.getAttribute("data-dialog") || "";
      var scrollRegion = dialog.querySelector(SELECTORS.dialogScroll);
      activeDialog = dialog;
      activeTrigger = trigger;
      returnFocusElement = focusTarget;
      dialogPhase = "opening";
      document.documentElement.setAttribute("data-dialog-state", "opening:" + name);
      setDialogTriggerState(name, true, trigger);
      dialog.setAttribute("aria-hidden", "false");
      dialog.classList.remove("is-closing");
      dialog.classList.add("is-open", "is-opening");
      document.body.classList.add("app-dialog-open");
      setBackgroundInert(true);

      if (scrollRegion) {
        scrollRegion.scrollTop = 0;
      }
      if (trigger.matches(SELECTORS.prefillSubject)) {
        prefillContactSubject(trigger);
      }
      playObjectSound(trigger.getAttribute("data-object") || "");
      runTypewriter(dialog);

      window.requestAnimationFrame(function () {
        if (sequence === transitionSequence && activeDialog === dialog) {
          focusFirstControl(dialog);
        }
      });

      return animateDialog(dialog, true, { trigger: trigger, switching: switching }).then(function () {
        if (sequence !== transitionSequence || activeDialog !== dialog) {
          return;
        }
        dialog.classList.remove("is-opening");
        dialogPhase = "open";
        document.documentElement.setAttribute("data-dialog-state", "open:" + name);
        document.body.classList.remove("app-dialog-switching");
      });
    }

    function openDialog(trigger) {
      var name = trigger.getAttribute("data-dialog-open");
      var dialog = name ? getDialog(name) : null;
      if (!dialog || (activeDialog === dialog && dialogPhase !== "closing")) {
        return Promise.resolve();
      }

      var sequence = ++transitionSequence;
      var previousDialog = activeDialog;
      var triggerInsidePreviousDialog = Boolean(previousDialog && previousDialog.contains(trigger));
      var focusTarget = triggerInsidePreviousDialog && returnFocusElement ? returnFocusElement : trigger;

      if (!previousDialog) {
        return beginDialogOpen(dialog, trigger, sequence, focusTarget, false);
      }

      document.body.classList.add("app-dialog-switching");
      dialogPhase = "switching";
      document.documentElement.setAttribute("data-dialog-state", "switching:" + name);
      previousDialog.classList.remove("is-opening");
      previousDialog.classList.add("is-closing");
      return animateDialog(previousDialog, false, { trigger: activeTrigger, switching: true }).then(function () {
        if (sequence !== transitionSequence) {
          return;
        }
        hideDialog(previousDialog);
        activeDialog = null;
        activeTrigger = null;
        return beginDialogOpen(dialog, trigger, sequence, focusTarget, true);
      });
    }

    function prepareBehaviorControls() {
      document.querySelectorAll(BEHAVIOR_CONTROL_SELECTOR).forEach(function (control) {
        if (isNativeButton(control)) {
          return;
        }
        if (!control.hasAttribute("role")) {
          control.setAttribute("role", "button");
        }
        if (!control.hasAttribute("tabindex")) {
          control.setAttribute("tabindex", "0");
        }
      });
    }

    function getBehaviorControl(target) {
      if (!(target instanceof Element)) {
        return null;
      }
      return target.closest(BEHAVIOR_CONTROL_SELECTOR);
    }

    function getObjectControl(target) {
      if (!(target instanceof Element)) {
        return null;
      }
      return target.closest(SELECTORS.objectControl);
    }

    function setObjectState(control, active) {
      if (!control) {
        return;
      }
      var objectName = control.getAttribute("data-object");
      if (!objectName) {
        return;
      }
      control.classList.toggle("is-object-active", Boolean(active));
      objectReactions.forEach(function (reaction) {
        reaction.classList.toggle(
          "is-active",
          Boolean(active && reaction.getAttribute("data-object-reaction") === objectName)
        );
      });
      if (scene) {
        if (active) {
          scene.setAttribute("data-active-object", objectName);
        } else if (scene.getAttribute("data-active-object") === objectName) {
          scene.removeAttribute("data-active-object");
        }
      }
    }

    function clearObjectStateWhenInactive(control) {
      window.requestAnimationFrame(function () {
        if (!control.matches(":hover") && document.activeElement !== control && !control.classList.contains("is-pointer-active")) {
          setObjectState(control, false);
        }
      });
    }

    function handlePointerOver(event) {
      var control = getObjectControl(event.target);
      if (!control || (event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) {
        return;
      }
      setObjectState(control, true);
    }

    function handlePointerOut(event) {
      var control = getObjectControl(event.target);
      if (!control || (event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) {
        return;
      }
      clearObjectStateWhenInactive(control);
    }

    function handlePointerDown(event) {
      var control = getObjectControl(event.target);
      if (!control) {
        return;
      }
      control.classList.add("is-pointer-active");
      setObjectState(control, true);
    }

    function handlePointerEnd(event) {
      var control = getObjectControl(event.target) || document.querySelector(SELECTORS.objectControl + ".is-pointer-active");
      if (!control) {
        return;
      }
      control.classList.remove("is-pointer-active");
      clearObjectStateWhenInactive(control);
    }

    function handleFocusIn(event) {
      var control = getObjectControl(event.target);
      if (control) {
        setObjectState(control, true);
      }
    }

    function handleFocusOut(event) {
      var behaviorControl = getBehaviorControl(event.target);
      if (behaviorControl) {
        behaviorControl.classList.remove("app-keyboard-active");
      }
      var objectControl = getObjectControl(event.target);
      if (objectControl) {
        clearObjectStateWhenInactive(objectControl);
      }
    }

    function handleClick(event) {
      var target = event.target instanceof Element ? event.target : null;
      if (!target) {
        return;
      }

      if (restoredSoundArmed) {
        startRestoredSound(event);
      }

      var soundControl = target.closest(SELECTORS.soundToggle);
      if (soundControl) {
        toggleSound(event);
        return;
      }

      var openTrigger = target.closest(SELECTORS.dialogOpen);
      if (openTrigger) {
        event.preventDefault();
        openDialog(openTrigger);
        return;
      }

      if (target.closest(SELECTORS.dialogClose)) {
        event.preventDefault();
        closeDialog(true);
        return;
      }

      if (target.matches(SELECTORS.dialogBackdrop) && activeDialog && activeDialog.contains(target)) {
        event.preventDefault();
        closeDialog(true);
      }
    }

    function handleKeydown(event) {
      if (event.key === "Escape" && activeDialog) {
        event.preventDefault();
        closeDialog(true);
        return;
      }

      if (event.key === "Tab" && activeDialog) {
        trapDialogFocus(event);
        return;
      }

      if (restoredSoundArmed && (event.key === "Enter" || event.key === " ")) {
        startRestoredSound(event);
      }

      var control = getBehaviorControl(event.target);
      if (!control || isNativeButton(control) || (event.key !== "Enter" && event.key !== " ")) {
        return;
      }
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      control.classList.add("app-keyboard-active");
      if (event.key === "Enter") {
        control.click();
      }
    }

    function handleKeyup(event) {
      var control = getBehaviorControl(event.target);
      if (!control || isNativeButton(control) || (event.key !== "Enter" && event.key !== " ")) {
        return;
      }
      event.preventDefault();
      var wasKeyboardActive = control.classList.contains("app-keyboard-active");
      control.classList.remove("app-keyboard-active");
      if (event.key === " " && wasKeyboardActive) {
        control.click();
      }
    }

    function handleVisibilityChange() {
      if (!ambienceAudio || !soundEnabled) {
        return;
      }
      if (document.hidden) {
        pausedForVisibility = soundStartedOnPage && !ambienceAudio.paused;
        pauseAudio(ambienceAudio, false);
        return;
      }
      if (pausedForVisibility && soundStartedOnPage) {
        pausedForVisibility = false;
        playAudio(ambienceAudio).then(function (started) {
          soundStartedOnPage = started;
        });
      }
    }

    function handleMotionPreference(event) {
      reducedMotion = Boolean(event.matches);
      document.documentElement.classList.toggle("app-reduced-motion", reducedMotion);
    }

    function initializeDialogs() {
      dialogs.forEach(function (dialog) {
        dialog.classList.remove("is-open", "is-opening", "is-closing");
        dialog.setAttribute("aria-hidden", "true");
      });
      dialogTriggers.forEach(function (trigger) {
        trigger.setAttribute("aria-expanded", "false");
      });
      setBackgroundInert(false);
      document.documentElement.setAttribute("data-dialog-state", "closed");
    }

    function initializeTypewriterText() {
      document.querySelectorAll(SELECTORS.typewriter).forEach(function (line) {
        originalTypewriterText.set(line, line.textContent || "");
      });
    }

    function initializeLoader() {
      var loader = document.querySelector(SELECTORS.loader);
      var progress = document.querySelector(SELECTORS.loaderProgress);
      var progressbar = document.querySelector(SELECTORS.loaderProgressbar);
      var status = document.querySelector(SELECTORS.loaderStatus);
      var value = document.querySelector(SELECTORS.loaderValue);
      var skip = document.querySelector(SELECTORS.loaderSkip);
      var criticalImages = Array.prototype.slice.call(document.querySelectorAll(SELECTORS.sceneImage + ", [data-critical-image]"));
      var repeatedVisit = readSessionFlag(VISIT_STORAGE_KEY);
      var startedAt = window.performance && typeof window.performance.now === "function" ? window.performance.now() : Date.now();
      var hasFinished = false;
      var finishRequested = false;
      var fallbackTimer = 0;
      var skipTimer = 0;
      var completedImages = 0;

      document.documentElement.classList.toggle("app-is-repeat-visit", repeatedVisit);
      document.documentElement.classList.toggle("app-reduced-motion", reducedMotion);
      if (page && "inert" in page) {
        page.inert = true;
      }

      function setProgress(amount, message) {
        var normalized = clamp(amount, 0, 1);
        var percentage = Math.round(normalized * 100);
        if (progress) {
          progress.style.setProperty("--app-loader-progress", String(normalized));
        }
        if (progressbar) {
          progressbar.setAttribute("aria-valuenow", String(percentage));
        }
        if (status && message) {
          status.textContent = message;
        }
        if (value) {
          value.textContent = String(percentage).padStart(2, "0") + "%";
        }
      }

      function markApplicationReady() {
        document.documentElement.classList.add("app-is-ready");
        if (page) {
          page.classList.add("app-is-ready");
          if ("inert" in page) {
            page.inert = false;
          }
        }
      }

      function completeLoader(skipped) {
        if (hasFinished) {
          return;
        }
        hasFinished = true;
        if (fallbackTimer) {
          window.clearTimeout(fallbackTimer);
        }
        if (skipTimer) {
          window.clearTimeout(skipTimer);
        }
        setProgress(1, skipped ? "SEQUENCE BYPASSED" : "CASE FILE READY");
        writeSessionFlag(VISIT_STORAGE_KEY, true);

        if (!loader) {
          markApplicationReady();
          return;
        }
        loader.classList.add("app-loader-complete");
        var settleDelay = reducedMotion || repeatedVisit || skipped ? 0 : 240;
        window.setTimeout(function () {
          markApplicationReady();
          loader.classList.add("app-loader-hidden");
          window.setTimeout(function () {
            loader.hidden = true;
          }, reducedMotion ? 0 : 440);
        }, settleDelay);
      }

      function requestFinish(skipped) {
        if (finishRequested || hasFinished) {
          return;
        }
        finishRequested = true;
        var now = window.performance && typeof window.performance.now === "function" ? window.performance.now() : Date.now();
        var elapsed = now - startedAt;
        var minimumDuration = skipped || reducedMotion ? 0 : (repeatedVisit ? 80 : 620);
        window.setTimeout(function () {
          completeLoader(Boolean(skipped));
        }, Math.max(0, minimumDuration - elapsed));
      }

      function waitForCriticalImage(image) {
        return new Promise(function (resolve) {
          var settled = false;
          function finishImage(success) {
            if (settled) {
              return;
            }
            settled = true;
            completedImages += 1;
            var loadedProgress = criticalImages.length ? completedImages / criticalImages.length : 1;
            setProgress(0.18 + loadedProgress * 0.62, success ? "DECODING DESK IMAGE" : "USING SCENE FALLBACK");

            if (success && typeof image.decode === "function") {
              image.decode().catch(function () {
                /* A loaded image can still be displayed when decode() rejects. */
              }).then(function () {
                setProgress(0.92, "ALIGNING OBJECT INDEX");
                resolve();
              });
              return;
            }
            resolve();
          }

          if (image.complete) {
            finishImage(image.naturalWidth > 0);
            return;
          }
          image.addEventListener("load", function () {
            finishImage(true);
          }, { once: true });
          image.addEventListener("error", function () {
            finishImage(false);
          }, { once: true });
        });
      }

      if (!loader) {
        markApplicationReady();
        return;
      }

      setProgress(0.08, repeatedVisit ? "RESTORING CASE FILE" : "LOCATING DESK IMAGE");
      fallbackTimer = window.setTimeout(function () {
        setProgress(0.96, "OPENING WITH AVAILABLE ASSETS");
        requestFinish(false);
      }, repeatedVisit ? REPEAT_VISIT_FALLBACK_MS : FIRST_VISIT_FALLBACK_MS);

      if (skip) {
        skip.addEventListener("click", function () {
          requestFinish(true);
        }, { once: true });
        if (!repeatedVisit && !reducedMotion) {
          skipTimer = window.setTimeout(function () {
            if (!hasFinished) {
              skip.hidden = false;
            }
          }, 700);
        }
      }

      if (!criticalImages.length) {
        setProgress(0.92, "ALIGNING OBJECT INDEX");
        requestFinish(false);
        return;
      }

      Promise.all(criticalImages.map(waitForCriticalImage)).then(function () {
        requestFinish(false);
      });
    }

    prepareBehaviorControls();
    initializeDialogs();
    initializeTypewriterText();
    initializeContactForm();
    initializeLoader();
    updateSoundControls();
    if (soundEnabled) {
      armRestoredSound();
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeydown);
    document.addEventListener("keyup", handleKeyup);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerup", handlePointerEnd, { passive: true });
    document.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (motionQuery && typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionPreference);
    }
  }

  onReady(init);
}());
