function registerUser() {
    let username = document.getElementById("regUsername").value.trim();
    let password = document.getElementById("regPassword").value.trim();

    if (username === "" || password === "") {
        alert("Please fill all fields.");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || {};

    if (users[username]) {
        alert("Username already exists.");
        return;
    }

    users[username] = password;
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful!");
    window.location.href = "login.html";
}

function loginUser() {
    let username = document.getElementById("loginUsername").value.trim();
    let password = document.getElementById("loginPassword").value.trim();

    if (username === "" || password === "") {
        alert("Please enter username and password.");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || {};

    if (users[username] && users[username] === password) {
        localStorage.setItem("loggedInUser", username);
        alert("Login successful!");
        window.location.href = "dashboard.html";
    } else {
        alert("Invalid username or password.");
    }
}

function logoutUser() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
}

function initializeDashboard() {
    let user = localStorage.getItem("loggedInUser");

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    let welcomeBox = document.getElementById("welcomeUser");
    if (welcomeBox) {
        welcomeBox.innerText = "Hello, " + user + "!";
    }

    let savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    startClock();
}

function calculate() {
    let input = document.getElementById("calc").value.trim();

    if (input === "") {
        alert("Please enter an expression.");
        return;
    }

    try {
        let result = eval(input);
        document.getElementById("calc").value = result;
    } catch (error) {
        alert("Invalid expression.");
    }
}

function addTask() {
    let taskInput = document.getElementById("task");
    let task = taskInput.value.trim();

    if (task === "") {
        alert("Please enter a task.");
        return;
    }

    let li = document.createElement("li");
    let span = document.createElement("span");
    span.textContent = task;

    let btn = document.createElement("button");
    btn.textContent = "Delete";
    btn.onclick = function () {
        li.remove();
    };

    li.appendChild(span);
    li.appendChild(btn);
    document.getElementById("list").appendChild(li);

    taskInput.value = "";
}

function startClock() {
    function updateClock() {
        let now = new Date();
        let time = now.toLocaleTimeString();
        let date = now.toDateString();

        let clockElement = document.getElementById("clock");
        let dateElement = document.getElementById("dateText");

        if (clockElement) clockElement.innerText = time;
        if (dateElement) dateElement.innerText = date;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

async function getWeather() {
    let city = document.getElementById("city").value.trim();
    let weatherBox = document.getElementById("weatherResult");

    if (city === "") {
        weatherBox.innerHTML = "<p>Please enter a city name.</p>";
        return;
    }

    weatherBox.innerHTML = "<p>Loading weather...</p>";

    try {
        let geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
        let geoResponse = await fetch(geoUrl);
        let geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            weatherBox.innerHTML = "<p>City not found.</p>";
            return;
        }

        let place = geoData.results[0];
        let lat = place.latitude;
        let lon = place.longitude;
        let cityName = place.name;
        let country = place.country;

        let weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code&timezone=auto`;

        let weatherResponse = await fetch(weatherUrl);
        let weatherData = await weatherResponse.json();

        let current = weatherData.current;
        let weatherText = getWeatherDescription(current.weather_code);

        weatherBox.innerHTML = `
            <div class="weather-card">
                <h3>${cityName}, ${country}</h3>
                <p><strong>Temperature:</strong> ${current.temperature_2m} °C</p>
                <p><strong>Humidity:</strong> ${current.relative_humidity_2m} %</p>
                <p><strong>Wind Speed:</strong> ${current.wind_speed_10m} km/h</p>
                <p><strong>Condition:</strong> ${weatherText}</p>
            </div>
        `;
    } catch (error) {
        weatherBox.innerHTML = "<p>Unable to fetch weather data.</p>";
    }
}

function getWeatherDescription(code) {
    if (code === 0) return "Clear sky";
    if (code === 1 || code === 2 || code === 3) return "Partly cloudy";
    if (code === 45 || code === 48) return "Fog";
    if (code === 51 || code === 53 || code === 55) return "Drizzle";
    if (code === 61 || code === 63 || code === 65) return "Rain";
    if (code === 71 || code === 73 || code === 75) return "Snow";
    if (code === 95) return "Thunderstorm";
    return "Unknown weather";
}

function convertUnit() {
    let value = parseFloat(document.getElementById("unitValue").value);
    let type = document.getElementById("conversionType").value;
    let result = document.getElementById("conversionResult");

    if (isNaN(value)) {
        result.innerText = "Please enter a valid number.";
        return;
    }

    let convertedValue = 0;
    let text = "";

    if (type === "cmToM") {
        convertedValue = value / 100;
        text = `${value} cm = ${convertedValue} m`;
    } else if (type === "mToCm") {
        convertedValue = value * 100;
        text = `${value} m = ${convertedValue} cm`;
    } else if (type === "kgToG") {
        convertedValue = value * 1000;
        text = `${value} kg = ${convertedValue} g`;
    } else if (type === "gToKg") {
        convertedValue = value / 1000;
        text = `${value} g = ${convertedValue} kg`;
    } else if (type === "cToF") {
        convertedValue = (value * 9 / 5) + 32;
        text = `${value} °C = ${convertedValue.toFixed(2)} °F`;
    } else if (type === "fToC") {
        convertedValue = (value - 32) * 5 / 9;
        text = `${value} °F = ${convertedValue.toFixed(2)} °C`;
    }

    result.innerText = text;
}

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
}