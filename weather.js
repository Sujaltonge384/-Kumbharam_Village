

/*
 * Kumbharam Village — Live Destination Weather
 * Uses existing HTML IDs and OpenWeather API.
 */

(() => {
  "use strict";

  // Paste your existing OpenWeather API key here.
  const API_KEY = "39450165cbcdc17742defa5e7ba8cf3a";

  const REFRESH_INTERVAL = 10 * 60 * 1000;

  const DESTINATIONS = {
    nilambur: {
      name: "Nilambur",
      lat: 11.28068525,
      lon: 76.2337731
    },
    thunchan: {
      name: "Thunchan Memorial, Tirur",
      lat: 10.907898,
      lon: 75.916248
    },
    adyanpara: {
      name: "Adyanpara Waterfall",
      lat: 11.354518,
      lon: 76.203152
    },
    arya: {
      name: "Arya Vaidya Sala, Kottakkal",
      lat: 10.996986,
      lon: 76.008926
    },
    hanging: {
      name: "Hanging Bridge, Nilambur",
      lat: 11.268018,
      lon: 76.206239
    }
  };

  let lastSuccessfulUpdate = 0;
  let requestInProgress = false;

  function getDestination() {
    const page = decodeURIComponent(
      window.location.pathname
    ).toLowerCase();

    if (page.includes("thunchan")) return DESTINATIONS.thunchan;
    if (page.includes("adyanpara")) return DESTINATIONS.adyanpara;
    if (page.includes("arya")) return DESTINATIONS.arya;
    if (page.includes("hanging bridge")) return DESTINATIONS.hanging;

    return DESTINATIONS.nilambur;
  }

  function getIcon(id, iconCode) {
    const day = String(iconCode).endsWith("d");

    if (id >= 200 && id < 300) return "⛈️";
    if (id >= 300 && id < 400) return "🌦️";
    if (id >= 500 && id < 600) return "🌧️";
    if (id >= 600 && id < 700) return "❄️";
    if (id >= 700 && id < 800) return "🌫️";
    if (id === 800) return day ? "☀️" : "🌙";
    if (id === 801) return day ? "🌤️" : "☁️";
    if (id === 802) return "⛅";
    if (id >= 803 && id <= 804) return "☁️";

    return "🌤️";
  }

  function setText(element, value) {
    if (element) element.textContent = value;
  }

  function formatTime(timestamp) {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }).format(new Date(timestamp * 1000));
  }

  async function loadWeather() {
    const tempElement = document.getElementById("weatherTemp");
    const descElement = document.getElementById("weatherDesc");
    const titleElement = document.querySelector(".weather-title");

    if (!tempElement || !descElement || requestInProgress) return;

    const destination = getDestination();
    requestInProgress = true;

    if (!lastSuccessfulUpdate) {
      setText(descElement, "Loading live weather...");
    }

    const url = new URL(
      "https://api.openweathermap.org/data/2.5/weather"
    );

    url.search = new URLSearchParams({
      lat: destination.lat,
      lon: destination.lon,
      units: "metric",
      appid: API_KEY
    });

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      12000
    );

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      const current = data.weather?.[0];

      if (!data.main || !current || !Number.isFinite(data.main.temp)) {
        throw new Error("Invalid weather response.");
      }

      const temperature = Math.round(data.main.temp);

      setText(tempElement, temperature);

      const icon = getIcon(current.id, current.icon);

      const description = current.description
        ? current.description.charAt(0).toUpperCase() +
          current.description.slice(1)
        : "Current conditions";

      setText(
        titleElement,
        `${icon} Weather Today · ${destination.name}`
      );

      const feels = Math.round(data.main.feels_like);
      const humidity = data.main.humidity;
      const wind = Math.round((data.wind?.speed || 0) * 3.6);

      setText(
        descElement,
        `${description} · Feels like ${feels}°C · Humidity ${humidity}% · Wind ${wind} km/h · Updated ${formatTime(data.dt)} IST`
      );

      lastSuccessfulUpdate = Date.now();

    } catch (error) {
      console.error("Weather loading error:", error);

      if (!lastSuccessfulUpdate) {
        setText(tempElement, "--");
        setText(descElement, "Live weather temporarily unavailable.");
      } else {
        setText(
          descElement,
          "Unable to refresh. Showing previous weather reading."
        );
      }

    } finally {
      clearTimeout(timeout);
      requestInProgress = false;
    }
  }

  function initWeather() {
    loadWeather();

    setInterval(() => {
      if (!document.hidden) loadWeather();
    }, REFRESH_INTERVAL);

    document.addEventListener("visibilitychange", () => {
      if (
        !document.hidden &&
        Date.now() - lastSuccessfulUpdate >= REFRESH_INTERVAL
      ) {
        loadWeather();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWeather, {
      once: true
    });
  } else {
    initWeather();
  }
})();
