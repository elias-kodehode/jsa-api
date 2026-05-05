const cardTemplate = document.querySelector("#card-template");
const holidayTemplate = document.querySelector("#holiday-template");
const searchInput = document.querySelector("#country-search-input");
const searchButton = document.querySelector("label button");
const list = document.querySelector("ul");


const countries = new Map();
countries.set("norway", "NO");
countries.set("sweden", "SE");

document.addEventListener("DOMContentLoaded", async () => {
    const yearsInAdvance = 9;
    const startingYear = 2026;
    searchButton.addEventListener("click", async () => {
        clearList();
        for(let x = 0; x < yearsInAdvance; x++){
            await getHolidays(searchInput.value.toLowerCase(), startingYear+x);
        }

        //reset input field
        searchInput.value = "";
    });


    const query = window.location.search;
    const urlParameters = new URLSearchParams(query);

    //only handle this if theres query parameters
    if(urlParameters.size > 0){
        clearList();
        const country = urlParameters.get("country").toLowerCase() ?? null;
        const year = urlParameters.get("year") ?? null;
        searchInput.value = country ?? "norway";
        for(let x = 0; x < yearsInAdvance; x++){
            await getHolidays(country ?? "norway", year ?? startingYear);
        }
    }



});

// Empty UL elements
function clearList(){
    list.innerHTML = '';
}

// get holidays from api and create UI
async function getHolidays(country, year) {
    if(!countries.has(country)){
        console.error(country + " not mapped");
        return;
    }

    console.log(`fetching for ${country} ${year}`)


    const holidays = await fetchHolidays(countries.get(country), year);
    let cardElement = createCard(country,holidays);
        
    list.appendChild(cardElement);
    return holidays;
}


// Create card copy from template
function createCard(country, holiday){
    const cardClone = document.importNode(cardTemplate.content, true);
    const header = cardClone.querySelector("h3");

    const holidaysContainer = cardClone.querySelector(".holidays");

    
    header.textContent = `${country} - ${holiday.year}`;
    
    
    for (const element of holiday.holidays) {
        const holidayClone = document.importNode(holidayTemplate.content, true);
        const holidayName = holidayClone.querySelector("#holiday-name");
        const holidayDate = holidayClone.querySelector("#holiday-date");

        holidayName.textContent = element.localName;
        holidayDate.textContent = element.date;
        holidaysContainer.appendChild(holidayClone);
    }


    return cardClone;
}



// Fetch holidays from api
async function fetchHolidays(countryCode = "NO", year = 2026){
    const base_url = "https://date.nager.at/api/v3/publicholidays";
    const url = `${base_url}/${year}/${countryCode}`;
    const response = await fetch(url);

    if(!response.ok){
        throw new Error("Error");
    }

    const result = await response.json();

    return {
        countryCode: countryCode,
        year: year,
        holidays: result
    };
}