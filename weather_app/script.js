// script.js

// API Configuration
const API_KEY = '3606dcde1536ed976fa6379109795475';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const weatherContent = document.getElementById('weather-content');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const retryBtn = document.getElementById('retry-btn');

// Weather display elements
const cityName = document.getElementById('city-name');
const dateTime = document.getElementById('date-time');
const tempValue = document.getElementById('temp-value');
const weatherIcon = document.getElementById('weather-icon');
const weatherDescription = document.getElementById('weather-description');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');

// Initial state
let currentCity = 'London';

// ========================
// 1. FETCHING DATA FROM API
// ========================

/**
 * Fetches weather data from OpenWeatherMap API
 * @param {string} city - City name to get weather for
 * @returns {Promise} - Promise resolving to weather data
 */
async function fetchWeatherData(city) {
    showLoading();
    
    // Construct the API URL
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    
    try {
        // Using Fetch API - returns a Promise
        const response = await fetch(url);
        
        // Check if response is ok (status 200-299)
        if (!response.ok) {
            // Handle HTTP errors (404, 500, etc.)
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        // Parse JSON response
        const data = await response.json();
        
        // Check if API returned an error
        if (data.cod !== 200) {
            throw new Error(data.message || 'Unknown API error');
        }
        
        return data;
        
    } catch (error) {
        // Re-throw the error to be handled by the caller
        throw error;
    }
}

// ========================
// 2. HANDLING ASYNCHRONOUS CALLS
// ========================

/**
 * Main function to get and display weather
 * Demonstrates different async handling patterns
 */
async function getWeather(city) {
    try {
        // Pattern 1: Async/await (modern, clean)
        const weatherData = await fetchWeatherData(city);
        displayWeather(weatherData);
        
        // Hide loading, show content
        hideLoading();
        showWeatherContent();
        
    } catch (error) {
        // Hide loading
        hideLoading();
        
        // Show error message
        showError(error.message);
        
        // Pattern 2: Using .then()/.catch() (alternative)
        // fetchWeatherData(city)
        //     .then(data => {
        //         displayWeather(data);
        //         hideLoading();
        //         showWeatherContent();
        //     })
        //     .catch(error => {
        //         hideLoading();
        //         showError(error.message);
        //     });
    }
}

// ========================
// 3. ERROR HANDLING & UI STATES
// ========================

/**
 * Displays weather data in the UI
 */
function displayWeather(data) {
    // Update all weather elements
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    tempValue.textContent = Math.round(data.main.temp);
    weatherDescription.textContent = data.weather[0].description;
    feelsLike.textContent = Math.round(data.main.feels_like);
    humidity.textContent = data.main.humidity;
    windSpeed.textContent = data.wind.speed;
    
    // Set weather icon
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].main;
    
    // Update date and time
    updateDateTime();
}

/**
 * Shows loading state
 */
function showLoading() {
    loadingElement.style.display = 'block';
    weatherContent.style.display = 'none';
    errorElement.style.display = 'none';
}

/**
 * Hides loading state
 */
function hideLoading() {
    loadingElement.style.display = 'none';
}

/**
 * Shows weather content
 */
function showWeatherContent() {
    weatherContent.style.display = 'block';
    errorElement.style.display = 'none';
}

/**
 * Shows error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    // User-friendly error messages
    let userMessage = message;
    
    if (message.includes('404')) {
        userMessage = "City not found. Please check the spelling.";
    } else if (message.includes('network') || message.includes('Failed to fetch')) {
        userMessage = "Network error. Please check your internet connection.";
    } else if (message.includes('401')) {
        userMessage = "Invalid API key. Please check your configuration.";
    }
    
    errorText.textContent = userMessage;
    errorElement.style.display = 'flex';
    weatherContent.style.display = 'none';
    
    console.error('Weather API Error:', message);
}

/**
 * Updates date and time display
 */
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    dateTime.textContent = now.toLocaleDateString('en-US', options);
}

// ========================
// 4. EVENT LISTENERS & INIT
// ========================

/**
 * Gets weather by geolocation
 */
function getWeatherByLocation() {
    if (!navigator.geolocation) {
        showError("Geolocation is not supported by your browser.");
        return;
    }
    
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        // Success callback
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                const url = `${BASE_URL}?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;
                
                const response = await fetch(url);
                if (!response.ok) throw new Error('Location weather fetch failed');
                
                const data = await response.json();
                displayWeather(data);
                hideLoading();
                showWeatherContent();
                cityInput.value = data.name;
                
            } catch (error) {
                hideLoading();
                showError("Could not fetch weather for your location.");
            }
        },
        // Error callback
        (error) => {
            hideLoading();
            showError("Location access denied. Please allow location access or search manually.");
        }
    );
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        currentCity = city;
        getWeather(city);
    } else {
        showError("Please enter a city name.");
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

locationBtn.addEventListener('click', getWeatherByLocation);

retryBtn.addEventListener('click', () => {
    getWeather(currentCity);
});

// Initialize with default city
getWeather(currentCity);