/* Classic script. API: scene(kind, [{ src: "relative/path.webp", alt: "..." }]).
   flyer: [cover, spread]; cards: [front logo, back logo]; others: [screen/cover].
   Load scenes.css and inherit the colour tokens from data.js. */
(function (global) {
  "use strict";

  function escapeAttribute(value) {
    return value.replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  global.scene = function (kind, pics) {
    var counts = { flyer: 2, phone: 1, laptop: 1, tv: 1, monitor: 1, report: 1, cards: 2 };
    if (!Object.prototype.hasOwnProperty.call(counts, kind)) {
      throw new TypeError("Unknown scene kind: " + kind);
    }
    if (!Array.isArray(pics) || pics.length !== counts[kind]) {
      throw new TypeError(kind + " requires " + counts[kind] + " picture(s).");
    }
    var pictures = pics.map(function (pic, index) {
      if (!pic || typeof pic.src !== "string" || !pic.src || typeof pic.alt !== "string") {
        throw new TypeError("Each scene picture requires a src and an alt string.");
      }
      var size = pic.width && pic.height ? ' width="' + pic.width + '" height="' + pic.height + '"' : '';
      return '<img src="' + escapeAttribute(pic.src) + '" alt="' + escapeAttribute(pic.alt) + '"' + size + (pic.dataIm ? ' data-im' : '') + (index === 0 ? ' data-scene-cover' : '') + ' decoding="async" draggable="false">';
    });
    var markup;

    switch (kind) {
      case "flyer":
        markup = '<div class="sc-object sc-flyer">' +
          '<div class="sc-sheet sc-flyer-spread">' + pictures[1] + '</div>' +
          '<div class="sc-sheet sc-flyer-cover">' + pictures[0] + '</div></div>';
        break;
      case "phone":
        markup = '<div class="sc-object sc-frame sc-phone"><div class="sc-screen">' + pictures[0] + '</div>' +
          '<span class="sc-phone-camera" aria-hidden="true"></span><span class="sc-phone-home" aria-hidden="true"></span></div>';
        break;
      case "laptop":
        markup = '<div class="sc-object sc-laptop"><div class="sc-frame sc-laptop-display">' +
          '<div class="sc-screen">' + pictures[0] + '</div><span class="sc-laptop-camera" aria-hidden="true"></span></div>' +
          '<div class="sc-laptop-base" aria-hidden="true"></div></div>';
        break;
      case "tv":
        markup = '<div class="sc-object sc-tv"><div class="sc-frame sc-tv-display"><div class="sc-screen">' + pictures[0] + '</div></div>' +
          '<div class="sc-tv-neck" aria-hidden="true"></div><div class="sc-frame sc-tv-foot" aria-hidden="true"></div></div>';
        break;
      case "monitor":
        markup = '<div class="sc-object sc-monitor"><div class="sc-frame sc-monitor-display"><div class="sc-screen">' + pictures[0] + '</div></div>' +
          '<div class="sc-monitor-neck" aria-hidden="true"></div><div class="sc-frame sc-monitor-foot" aria-hidden="true"></div></div>';
        break;
      case "report":
        markup = '<div class="sc-object sc-report"><div class="sc-sheet sc-report-book">' + pictures[0] + '</div></div>';
        break;
      case "cards":
        markup = '<div class="sc-object sc-cards"><div class="sc-sheet sc-card sc-card-back">' + pictures[1] + '</div>' +
          '<div class="sc-sheet sc-card sc-card-front">' + pictures[0] + '</div></div>';
        break;
    }

    return '<div class="sc-scene sc-scene--' + kind + '" data-scene="' + kind + '">' +
      '<span class="sc-contact" aria-hidden="true"></span>' + markup + '</div>';
  };
}(window));
