import { API_KEY } from './config/apiConfig.js';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');

const cityName = document.getElementById('cityName');
const dateTime = document.getElementById('dateTime');
const temperature = document.getElementById('temperature');
const weatherCondition = document.getElementById('weatherCondition');
const weatherIcon = document.getElementById('weatherIcon');

const wind = document.getElementById('wind');
const humidity = document.getElementById('humidity');
const feelsLike = document.getElementById('feelsLike');
const aqi = document.getElementById('aqi');

const forecastContainer =
document.getElementById('forecastContainer');

const suggestionsBox =
document.getElementById('suggestions');

searchBtn.addEventListener('click', () => {

  const city = cityInput.value.trim();

  if(city !== ''){
    getWeather(city);
  }

});

cityInput.addEventListener('keypress', (e) => {

  if(e.key === 'Enter'){
    searchBtn.click();
  }

});

cityInput.addEventListener('input', async () => {

  const query = cityInput.value.trim();

  if(query.length < 2){

    suggestionsBox.style.display = 'none';

    return;
  }

  const geoURL =
  `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`;

  const response =
  await fetch(geoURL);

  const data =
  await response.json();

  suggestionsBox.innerHTML = '';

  if(data.length > 0){

    suggestionsBox.style.display = 'block';

    data.forEach(place => {

      const div =
      document.createElement('div');

      div.classList.add('suggestion-item');

      div.innerText =
      `${place.name}, ${place.state || ''}, ${place.country}`;

      div.addEventListener('click', () => {

        cityInput.value =
        `${place.name}`;

        suggestionsBox.style.display =
        'none';

        getWeatherByCoords(
          place.lat,
          place.lon
        );

      });

      suggestionsBox.appendChild(div);

    });

  }

});

window.addEventListener('load', () => {

  if(navigator.geolocation){

    navigator.geolocation.getCurrentPosition(

      (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        getWeatherByCoords(lat, lon);

      },

      () => {

        getWeather('Lucknow');

      }

    );

  }else{

    getWeather('Lucknow');

  }

});

async function getWeather(city){

  try{

    const geoURL =
    `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`;

    const geoResponse = await fetch(geoURL);

    const geoData = await geoResponse.json();

    if(geoData.length === 0){

      alert("Location not found");

      return;

    }

    const lat = geoData[0].lat;
    const lon = geoData[0].lon;

    getWeatherByCoords(lat, lon);

  }catch(error){

    console.log(error);

  }

}

async function getWeatherByCoords(lat, lon){

  try{

    const currentWeatherURL =
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const weatherResponse =
    await fetch(currentWeatherURL);

    const weatherData =
    await weatherResponse.json();

    updateCurrentWeather(weatherData);

    getAQI(lat, lon);

    getForecast(lat, lon);

  }catch(error){

    console.log(error);

  }

}

function updateCurrentWeather(data){

  cityName.innerText =
  `${data.name}, ${data.sys.country}`;

  const now = new Date();

  dateTime.innerText =
  now.toLocaleString();

  temperature.innerText =
  `${Math.round(data.main.temp)}°C`;

  weatherCondition.innerText =
  data.weather[0].main;

  wind.innerText =
  `${data.wind.speed} km/h`;

  humidity.innerText =
  `${data.main.humidity}%`;

  feelsLike.innerText =
  `${Math.round(data.main.feels_like)}°C`;

  weatherIcon.src =
  `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  changeBackground(
    data.weather[0].main,
    data.weather[0].icon
  );

}

async function getAQI(lat, lon){

  const aqiURL =
  `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

  const response =
  await fetch(aqiURL);

  const data =
  await response.json();

  const level =
  data.list[0].main.aqi;

  const labels = {
    1:'Good',
    2:'Fair',
    3:'Moderate',
    4:'Poor',
    5:'Very Poor'
  };

  aqi.innerText = labels[level];

}

async function getForecast(lat, lon){

  const forecastURL =
  `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response =
  await fetch(forecastURL);

  const data =
  await response.json();

  forecastContainer.innerHTML = '';

  const dailyData =
  data.list.filter(item =>
    item.dt_txt.includes('12:00:00')
  );

  dailyData.slice(0,7).forEach(day => {

    const date =
    new Date(day.dt_txt);

    const card =
    document.createElement('div');

    card.classList.add('forecast-card');

    card.innerHTML = `

      <h4>
        ${date.toLocaleDateString('en-US',
        { weekday:'short' })}
      </h4>

      <img
        src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png"
      >

      <p>
        ${day.weather[0].main}
      </p>

      <h3>
        ${Math.round(day.main.temp)}°C
      </h3>

    `;

    forecastContainer.appendChild(card);

  });

}

//place to visit 
function updatePlaces(weather){

  const places = {

    Clear: [
      {
        name: "Goa Beach",
        desc: "Perfect sunny weather for beach activities."
      },
      {
        name: "Nainital Lake",
        desc: "Enjoy peaceful lake views and boating."
      },
      {
        name: "Jaipur",
        desc: "Great time for sightseeing and forts."
      },
      {
        name: "Kerala Backwaters",
        desc: "Beautiful weather for nature trips."
      }
    ],

    Rain: [
      {
        name: "Cozy Cafes",
        desc: "Best time to relax indoors with coffee."
      },
      {
        name: "Museums",
        desc: "Explore history during rainy weather."
      },
      {
        name: "Shillong",
        desc: "Rain enhances the beauty of waterfalls."
      },
      {
        name: "Munnar",
        desc: "Cloudy hills become extra scenic."
      }
    ],

    Clouds: [
      {
        name: "Manali",
        desc: "Cool cloudy climate for mountain trips."
      },
      {
        name: "Darjeeling",
        desc: "Enjoy tea gardens and foggy landscapes."
      },
      {
        name: "Ooty",
        desc: "Pleasant atmosphere for sightseeing."
      },
      {
        name: "Coorg",
        desc: "Perfect weather for greenery lovers."
      }
    ]

  };

  const selected =
  places[weather] || places["Clear"];

  selected.forEach((place,index)=>{

    document.getElementById(
      `place${index + 1}Name`
    ).innerText = place.name;

    document.getElementById(
      `place${index + 1}Desc`
    ).innerText = place.desc;

  });

}
//
function changeBackground(weather, icon){

  const body = document.body;

  const isNight = icon.includes('n');

  if(isNight){

    body.style.backgroundImage =
    "url('https://images.unsplash.com/photo-1488866022504-f2584929ca5f?q=80&w=1162&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')";

  }

  else if(
    weather === 'Rain' ||
    weather === 'Drizzle' ||
    weather === 'Thunderstorm'
  ){

    body.style.backgroundImage =
    "url('https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1600&auto=format&fit=crop')";

  }

  else if(weather === 'Clouds'){

    body.style.backgroundImage =
    "url('https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1600&auto=format&fit=crop')";

  }

  else{

    body.style.backgroundImage =
    "url('https://images.unsplash.com/photo-1503803548695-c2a7b4a5b875?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')";

  }

}