(function () {
  var script = document.currentScript;
  if (!script) return;

  var srcUrl = new URL(script.src, window.location.href);
  var origin = srcUrl.origin;
  var basePath = srcUrl.pathname.replace(/\/widget\.js$/, "");
  if (basePath === "/") basePath = "";

  var org = script.getAttribute("data-org") || "";
  var targetSelector = script.getAttribute("data-target");
  var height = script.getAttribute("data-height") || "640";
  var width = script.getAttribute("data-width") || "100%";

  var target = null;
  if (targetSelector) {
    target = document.querySelector(targetSelector);
  }
  if (!target) {
    target = script.parentElement;
  }
  if (!target) return;

  var iframe = document.createElement("iframe");
  iframe.src =
    origin + basePath + "/embed?org=" + encodeURIComponent(org);
  iframe.width = width;
  iframe.height = height;
  iframe.style.border = "0";
  iframe.style.display = "block";
  iframe.style.borderRadius = "12px";
  iframe.setAttribute("loading", "lazy");
  iframe.setAttribute("title", "Booking widget");

  target.appendChild(iframe);
})();
