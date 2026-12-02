(function () {
  "use strict";

  var root = document.documentElement;
  var key = "inkedout-theme";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function saved() {
    try {
      var value = localStorage.getItem(key);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function system() {
    return media && media.matches ? "dark" : "light";
  }

  function current() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function render(theme) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", theme);

    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      var label = buttons[i].querySelector("[data-theme-label]");
      if (label) {
        label.textContent = dark ? "Light" : "Dark";
      }
    }

    var images = document.querySelectorAll("[data-theme-src-light][data-theme-src-dark]");
    for (var j = 0; j < images.length; j += 1) {
      var src = dark
        ? images[j].getAttribute("data-theme-src-dark")
        : images[j].getAttribute("data-theme-src-light");
      if (src && images[j].getAttribute("src") !== src) {
        images[j].setAttribute("src", src);
      }
    }
  }

  function save(theme) {
    try {
      localStorage.setItem(key, theme);
    } catch (error) {
      /* Storage may be blocked; the toggle still works for this page. */
    }
  }

  function toggle() {
    var next = current() === "dark" ? "light" : "dark";
    render(next);
    save(next);
  }

  function bind() {
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i += 1) {
      if (buttons[i].getAttribute("data-bound") === "true") {
        continue;
      }
      buttons[i].setAttribute("data-bound", "true");
      buttons[i].addEventListener("click", toggle);
    }
  }

  render(saved() || system());

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      render(saved() || current());
      bind();
    });
  } else {
    bind();
  }

  if (media) {
    var onSystemChange = function (event) {
      if (!saved()) {
        render(event.matches ? "dark" : "light");
      }
    };
    if (media.addEventListener) {
      media.addEventListener("change", onSystemChange);
    } else if (media.addListener) {
      media.addListener(onSystemChange);
    }
  }

  window.addEventListener("storage", function (event) {
    if (event.key === key && (event.newValue === "dark" || event.newValue === "light")) {
      render(event.newValue);
    }
  });
})();
