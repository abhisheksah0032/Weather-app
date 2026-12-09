const change = document.getElementById("change-btn");
const search = document.getElementById("search-box");
const country = document.getElementById("country-input");
const apply = document.getElementById("apply-btn");
const close = document.getElementById("close-btn");
const locationName = document.getElementById("location-name");
const temperature = document.querySelector(".temperature");
const condition = document.querySelector(".condition-vertical");
const hourlyList = document.querySelector(".hourly-list");
const apiKey = "8397888d16a86635df552902f0c7e05c";
const recentList = document.getElementById("recent-list");
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];
change.addEventListener("click", () => {
    search.classList.add("active");
    showRecentCities();

});
close.addEventListener("click", () => {
    search.classList.remove("active");

});
apply.addEventListener("click", () => {
    const city = country.value.trim();
    if (city !== "") {
        getWeather(city);
        getForcast(city);
        country.value = "";
        search.classList.remove("active")
    }
    else {
        alert("Enter city name!!!")
    }
});
country.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        apply.click();
    }
});
async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) {
        alert("City is not found, sahi speling search kar");
        return;
    }
    const data = await response.json();
    locationName.textContent = data.name;
    saveCity(data.name);
    temperature.innerHTML = `${Math.round(data.main.temp) + "℃"}`;
    condition.textContent = `It's ${data.weather[0].main}`;
}
async function getForcast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) return;
    const data = await response.json();
    hourlyList.innerHTML = "";
    const nextFourSlots = data.list.slice(0, 4)
    nextFourSlots.forEach((item) => {
        const date = new Date(item.dt_txt);
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const temp = Math.round(item.main.temp);
        const weatherMain = item.weather[0].main;
        let icon = "⛅";
        if (weatherMain === "Clear") icon = "☀️";
        else if (weatherMain === "Rain") icon = "🌧️";
        hourlyList.innerHTML += `
            <div class="hour-item">
                <div class="icon">${icon}</div>
                <span class="time">${time}</span>
                <span class="hour-temp">${temp}°</span>
            </div>
        `;
    });
}
function saveCity(cityName) {
    recentCities = recentCities.filter(c => c.toLowerCase() !== cityName.toLowerCase());
    recentCities.unshift(cityName);
    recentCities = recentCities.slice(0, 4);
    localStorage.setItem("recentCities", JSON.stringify(recentCities));
}

function showRecentCities() {
    recentList.innerHTML = "";
    recentCities.forEach((city) => {
        const btn = document.createElement("recent-item");
        btn.className = "recent-item";
        btn.textContent = city;
        btn.addEventListener("click", () => {
            getWeather(city);
            getForcast(city);
            search.classList.remove("active");
            
        });
        recentList.appendChild(btn);
    });
}

getWeather("Bhilwara");
getForcast("Bhilwara");
