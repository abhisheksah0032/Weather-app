const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = searchForm.querySelector("button");
const weatherCard = document.querySelector(".weather-card");
const statusMessage = document.getElementById("status");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const cityName = document.getElementById("city");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code === 1) return "🌤️";
    if (code === 2) return "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 57) return "🌦️";
    if (code >= 61 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 85 && code <= 86) return "🌨️";
    if (code >= 95) return "⛈️";
    return "🌡️";
}

async function searchWeather(city) {
    const query = city.trim();

    if (!query) {
        statusMessage.textContent = "Please enter a city name.";
        statusMessage.dataset.error = "true";
        cityInput.focus();
        return;
    }

    searchButton.disabled = true;
    statusMessage.dataset.error = "false";
    statusMessage.textContent = "Searching...";

    try {
        const locationUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
        const locationResponse = await fetch(locationUrl);

        if (!locationResponse.ok) {
            throw new Error("Location search failed");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found");
        }

        const location = locationData.results[0];
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;
        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Weather request failed");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        if (!current) {
            throw new Error("Weather data unavailable");
        }

        weatherIcon.textContent = getWeatherIcon(current.weather_code);
        temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
        cityName.textContent = location.name;
        humidity.textContent = `${current.relative_humidity_2m}%`;
        windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
        weatherCard.classList.add("has-weather");
        statusMessage.textContent = "";
        statusMessage.dataset.error = "false";
    } catch (error) {
        weatherCard.classList.remove("has-weather");
        statusMessage.dataset.error = "true";
        statusMessage.textContent =
            error.message === "City not found"
                ? `City "${query}" not found.`
                : "Unable to load weather. Please try again.";
    } finally {
        searchButton.disabled = false;
    }
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchWeather(cityInput.value);
});