(function () {

  /*
    ============================================================
    CATEGORY PAGE DETECTION – REFERENCE FILE
    ============================================================

    This file contains TWO SAFE WAYS to detect category pages.

    1) Tealium based detection (utag_data)
       This is the preferred approach when the site already
       exposes page context via Tealium.
       This matches how your CT392 code works.

    2) gtag page_view detection
       This is a fallback reference for sites where page context
       only exists inside gtag calls and not utag_data.

    Use ONE approach at a time in real experiments.
  */

  var RUN_FLAG = "__CATEGORY_PAGE_REFERENCE__";
  if (window[RUN_FLAG]) return;
  window[RUN_FLAG] = true;

  /*
    ============================================================
    APPROACH 1 – TEALIUM / utag_data (RECOMMENDED)
    ============================================================

    When to use
    The site uses Tealium
    utag_data is available on page load
    You want synchronous and simple logic
    This is how your CT392 PDP code works

    Why this is strong
    No event interception
    No timing issues in console or Target
    Very readable and stable
  */

  (function categoryViaUtagData() {

    var ut = window.utag_data || {};
    var pageType = String(
      ut.page && ut.page.type || ""
    ).toLowerCase();

    if (pageType !== "category") {
      console.log("[Category Ref][utag] Not a category page:", pageType);
      return;
    }

    console.log("[Category Ref][utag] Category page detected", ut);

    // PLACE CATEGORY ONLY LOGIC HERE
    // Example: inject banners, move filters, run experiments

  })();

  /*
    ============================================================
    APPROACH 2 – GTAG page_view PAYLOAD
    ============================================================

    When to use
    Page context exists only in gtag
    dataLayer stores gtag arguments arrays
    SPA navigation fires page_view events

    Important
    This listens for FUTURE page_view events
    It also checks already fired events in dataLayer
    This avoids the console timing issue you hit
  */

  (function categoryViaGtag() {

    function isCategoryPayload(payload) {
      return (
        payload &&
        payload.Page_Type &&
        String(payload.Page_Type).toLowerCase() === "category"
      );
    }

    function runCategoryLogic(payload) {
      console.log("[Category Ref][gtag] Category page detected", payload);

      // PLACE CATEGORY ONLY LOGIC HERE
    }

    // Check already fired gtag page_view events
    if (window.dataLayer && window.dataLayer.length) {
      for (var i = window.dataLayer.length - 1; i >= 0; i--) {
        var item = window.dataLayer[i];

        if (
          Array.isArray(item) &&
          item[0] === "event" &&
          item[1] === "page_view" &&
          isCategoryPayload(item[2])
        ) {
          runCategoryLogic(item[2]);
          break;
        }
      }
    }

    // Listen for future page_view events (SPA safe)
    if (typeof window.gtag === "function") {
      var originalGtag = window.gtag;

      window.gtag = function () {
        if (
          arguments &&
          arguments[0] === "event" &&
          arguments[1] === "page_view" &&
          isCategoryPayload(arguments[2])
        ) {
          runCategoryLogic(arguments[2]);
        }

        return originalGtag.apply(this, arguments);
      };
    }

  })();

})();
