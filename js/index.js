// 🌤️ API Key
const apiKey = "87b9b9b285e147a8a13161436252910";

// 🌍 عناصر الصفحة
let todayName = document.getElementById("today_date_day_name");
let todayNumber = document.getElementById("today_date_day_number");
let todayMonth = document.getElementById("today_date_month");
let todayLocation = document.getElementById("today_location");
let todayTemp = document.getElementById("today_temp");
let todayConditionImg = document.getElementById("today_condition_img");
let todayConditionText = document.getElementById("today_condition_text");
let humidity = document.getElementById("humidity");
let wind = document.getElementById("wind");
let windDirection = document.getElementById("wind_direction");

// ⛅ عناصر الأيام التالية
let nextDay = document.getElementsByClassName("next_day_name");
let nextMaxTemp = document.getElementsByClassName("next_max_temp");
let nextMinTemp = document.getElementsByClassName("next_min_temp");
let nextConditionImg = document.getElementsByClassName("next_condition_img");
let nextConditionText = document.getElementsByClassName("next_condition_text");

// 🔎 البحث
let searchInput = document.getElementById("search");
let searchBtn = document.getElementById("submit");

// 🔽 إنشاء صندوق الاقتراحات (autocompletion)
let suggestionsBox = document.getElementById("suggestionBox");
suggestionsBox.style.display = "none";


// 🌦️ جلب بيانات الطقس
async function getWeatherData(city) {
  let weatherResponse = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=3`
  );
  let weatherData = await weatherResponse.json();
  return weatherData;
}

// 📅 عرض بيانات اليوم
function displayTodayData(data) {
  let date = new Date(data.location.localtime);
  todayName.innerHTML = date.toLocaleDateString("en-US", { weekday: "long" });
  todayNumber.innerHTML = date.getDate();
  todayMonth.innerHTML = date.toLocaleDateString("en-US", { month: "long" });
  todayLocation.innerHTML = data.location.name;
  todayTemp.innerHTML = `${data.current.temp_c}°C`;
  todayConditionImg.src = `https:${data.current.condition.icon}`;
  todayConditionText.innerHTML = data.current.condition.text;
  humidity.innerHTML = data.current.humidity + "%";
  wind.innerHTML = data.current.wind_kph + " km/h";
  windDirection.innerHTML = data.current.wind_dir;
}

// ☀️ عرض الأيام القادمة
function displayNextData(data) {
  let forecastData = data.forecast.forecastday;
  for (let i = 0; i < 2; i++) {
    let day = new Date(forecastData[i + 1].date);
    nextDay[i].innerHTML = day.toLocaleDateString("en-US", { weekday: "long" });
    nextMaxTemp[i].innerHTML = `${forecastData[i + 1].day.maxtemp_c}°C`;
    nextMinTemp[i].innerHTML = `${forecastData[i + 1].day.mintemp_c}°`;
    nextConditionImg[i].src = `https:${forecastData[i + 1].day.condition.icon}`;
    nextConditionText[i].innerHTML = forecastData[i + 1].day.condition.text;
  }
}

// 📍 الحصول على موقع المستخدم
async function getUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async function (position) {
        let lat = position.coords.latitude;
        let lon = position.coords.longitude;
        let weatherResponse = await fetch(
          `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=3`
        );
        let weatherData = await weatherResponse.json();
        displayTodayData(weatherData);
        displayNextData(weatherData);
      },
      function () {
        console.log("User denied geolocation. Showing default city.");
        startApp("London");
      }
    );
  } else {
    console.log("Geolocation not supported. Showing default city.");
    startApp("London");
  }
}

// 🚀 بدء التطبيق
async function startApp(city = "London") {
  let weatherData = await getWeatherData(city);
  displayTodayData(weatherData);
  displayNextData(weatherData);
}
getUserLocation();

// 🔎 البحث بالزرار
searchBtn.addEventListener("click", async function () {
  let city = searchInput.value.trim();
  if (city.length > 0) {
    let weatherData = await getWeatherData(city);
    displayTodayData(weatherData);
    displayNextData(weatherData);
  }
});

// ✨ autocomplete اقتراح المدن أثناء الكتابة
searchInput.addEventListener("input", async function () {
  let query = searchInput.value.trim();

  if (query.length < 2) {
    suggestionsBox.innerHTML = "";
    suggestionsBox.style.display = "none";
    return;
  }

  let response = await fetch(
    `https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${query}`
  );
  let suggestions = await response.json();

  suggestionsBox.innerHTML = "";
  suggestionsBox.style.display = "block";

  suggestions.forEach((city) => {
    let li = document.createElement("li");
    li.textContent = `${city.name}, ${city.country}`;
    li.className = "suggestion-item"; // ✅ استخدم كلاسنا
    li.addEventListener("click", async function (e) {
      e.stopPropagation();
      searchInput.value = city.name;
      suggestionsBox.style.display = "none";
      let weatherData = await getWeatherData(city.name);
      displayTodayData(weatherData);
      displayNextData(weatherData);
    });
    suggestionsBox.appendChild(li);
  });
});

// 🧠 إخفاء الصندوق عند الضغط خارج الإنبت أو الصندوق
document.addEventListener("click", function (event) {
  if (
    !searchInput.contains(event.target) && 
    !suggestionsBox.contains(event.target)
  ) {
    suggestionsBox.style.display = "none";
  }
});



