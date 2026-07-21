(function () {
    const endpoints = {
        airlines: "controllers/airlineoperations.php?getairlines=1",
        cities: "controllers/cityoperations.php?getcities=1",
        flights: "controllers/flightoperations.php?getflights=1",
        payments: "controllers/paymentoperations.php?getpayments=1",
        bookings: "controllers/bookingoperations.php"
    };

    const state = {
        airlines: [],
        cities: [],
        flights: [],
        payments: [],
        currentResults: [],
        selectedFlight: null,
        selectedTrip: "round",
        selectedFlightId: ""
    };

    const routePairs = [
        ["Nairobi", "Dubai"],
        ["Nairobi", "London"],
        ["Entebbe", "Kigali"],
        ["Dar es Salaam", "Mumbai"],
        ["Addis Ababa", "New York"],
        ["Johannesburg", "Dubai"]
    ];

    document.addEventListener("DOMContentLoaded", init);

    async function init() {
        setDefaultDates();
        bindTripToggle();
        bindSearch();
        bindSwap();
        await loadData();
        renderMetrics();
        renderCitySelects();
        renderRoutes();
        renderAirlines();
        updateSearchPreview();
    }

    async function loadData() {
        const [airlines, cities, flights, payments] = await Promise.all([
            fetchJSON(endpoints.airlines),
            fetchJSON(endpoints.cities),
            fetchJSON(endpoints.flights),
            fetchJSON(endpoints.payments)
        ]);

        state.airlines = unwrapData(airlines);
        state.cities = unwrapData(cities);
        state.flights = unwrapData(flights);
        state.payments = unwrapData(payments);
    }

    async function fetchJSON(url) {
        try {
            const response = await fetch(url, { headers: { "Accept": "application/json" } });
            if (!response.ok) {
                throw new Error("Request failed");
            }
            return await response.json();
        } catch (error) {
            return { status: "error", data: [] };
        }
    }

    function unwrapData(payload) {
        if (!payload) {
            return [];
        }

        let data = payload.data;
        if (data && data.data) {
            data = data.data;
        }

        return Array.isArray(data) ? data : [];
    }

    function setDefaultDates() {
        const departInput = document.getElementById("depart-date");
        const returnInput = document.getElementById("return-date");
        const departDate = daysFromNow(7);
        const returnDate = daysFromNow(14);

        departInput.min = todayISO();
        returnInput.min = departDate;
        departInput.value = departDate;
        returnInput.value = returnDate;
    }

    function bindTripToggle() {
        document.querySelectorAll(".trip-toggle button").forEach((button) => {
            button.addEventListener("click", () => {
                document.querySelectorAll(".trip-toggle button").forEach((item) => item.classList.remove("active"));
                button.classList.add("active");
                state.selectedTrip = button.dataset.trip;
                updateTripFields();
                updateSearchPreview();
            });
        });
    }

    function bindSearch() {
        document.getElementById("search").addEventListener("submit", (event) => {
            event.preventDefault();
            const isValid = updateSearchPreview({ submitted: true });
            if (isValid) {
                document.getElementById("search-output").scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }

    function bindSwap() {
        document.getElementById("swap-cities").addEventListener("click", () => {
            const from = document.getElementById("from-city");
            const to = document.getElementById("to-city");
            const previousFrom = from.value;

            from.value = to.value;
            to.value = previousFrom;
            updateSearchPreview();
        });
    }

    function updateTripFields() {
        const returnField = document.getElementById("return-date-field");
        const returnInput = document.getElementById("return-date");
        const isOneWay = state.selectedTrip === "oneway";

        returnField.classList.toggle("field-hidden", isOneWay);
        returnInput.disabled = isOneWay;
    }

    function renderMetrics() {
        const countryCount = new Set(state.cities.map((city) => city.countryname).filter(Boolean)).size;
        document.getElementById("city-count").textContent = state.cities.length || "0";
        document.getElementById("airline-count").textContent = state.airlines.length || "0";
        document.getElementById("country-count").textContent = countryCount || "0";
    }

    function renderCitySelects() {
        const from = document.getElementById("from-city");
        const to = document.getElementById("to-city");
        const cities = state.cities.length ? state.cities : fallbackCities();

        from.innerHTML = "";
        to.innerHTML = "";

        cities.forEach((city) => {
            from.appendChild(cityOption(city));
            to.appendChild(cityOption(city));
        });

        from.value = findCityName("Nairobi", cities);
        to.value = findCityName("Dubai", cities);

        ["change", "input"].forEach((eventName) => {
            from.addEventListener(eventName, updateSearchPreview);
            to.addEventListener(eventName, updateSearchPreview);
        });

        document.getElementById("depart-date").addEventListener("change", handleDepartChange);
        document.getElementById("return-date").addEventListener("change", updateSearchPreview);
        document.getElementById("travelers").addEventListener("input", updateSearchPreview);
        document.getElementById("cabin-class").addEventListener("change", updateSearchPreview);
    }

    function cityOption(city) {
        const option = document.createElement("option");
        option.value = city.cityname;
        option.textContent = city.countryname ? `${city.cityname}, ${city.countryname}` : city.cityname;
        return option;
    }

    function findCityName(name, cities) {
        const found = cities.find((city) => city.cityname === name);
        return found ? found.cityname : cities[0].cityname;
    }

    function renderRoutes() {
        const target = document.getElementById("route-results");
        const citiesByName = new Map(getCities().map((city) => [city.cityname, city]));
        const cards = routePairs
            .filter(([from, to]) => citiesByName.has(from) && citiesByName.has(to))
            .map(([from, to], index) => routeCard(citiesByName.get(from), citiesByName.get(to), index));

        target.innerHTML = cards.length ? cards.join("") : `<p class="loading">Route suggestions will appear after cities are available.</p>`;

        target.querySelectorAll(".route-card").forEach((card) => {
            card.addEventListener("click", () => chooseRoute(card.dataset.from, card.dataset.to));
            card.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    chooseRoute(card.dataset.from, card.dataset.to);
                }
            });
        });
    }

    function routeCard(from, to, index) {
        const price = 230 + (index * 75);
        const airline = state.airlines[index % Math.max(state.airlines.length, 1)];
        const airlineName = airline ? airline.airlinename : "Partner airline";

        return `
            <article class="route-card" role="button" tabindex="0" data-from="${escapeAttr(from.cityname)}" data-to="${escapeAttr(to.cityname)}">
                <div class="route-top">
                    <span class="route-code"><i class="fa-solid fa-plane" aria-hidden="true"></i>${airportCode(from.cityname)} -> ${airportCode(to.cityname)}</span>
                    <span class="price-pill">From $${price}</span>
                </div>
                <h3>${from.cityname} to ${to.cityname}</h3>
                <p>${from.countryname || "Origin"} departure with ${airlineName}. Select this route to search it instantly.</p>
            </article>
        `;
    }

    function chooseRoute(fromName, toName) {
        document.getElementById("from-city").value = fromName;
        document.getElementById("to-city").value = toName;
        updateSearchPreview({ submitted: true });
        document.getElementById("search").scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function renderAirlines() {
        const target = document.getElementById("airline-list");
        const airlines = state.airlines.slice(0, 9);

        target.innerHTML = airlines.length
            ? airlines.map(airlineCard).join("")
            : `<p class="loading">Airlines will appear once the database endpoint responds.</p>`;
    }

    function airlineCard(airline) {
        const initials = (airline.iatacode || airline.airlinename || "FL").slice(0, 2).toUpperCase();
        const country = airline.countryname || "Global route network";
        const website = airline.website || "#";
        const link = airline.website
            ? `<a href="${website}" target="_blank" rel="noreferrer">Visit airline <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
            : "";

        return `
            <article class="airline-card">
                <span class="airline-logo">${initials}</span>
                <div>
                    <h3>${airline.airlinename}</h3>
                    <p>${country}${airline.iatacode ? ` · ${airline.iatacode}` : ""}</p>
                    ${link}
                </div>
            </article>
        `;
    }

    function updateSearchPreview(options = {}) {
        const search = getSearchValues();
        const validation = validateSearch(search);
        const message = document.getElementById("search-message");

        state.selectedFlightId = "";
        state.selectedFlight = null;
        message.textContent = validation.message;
        message.classList.toggle("is-error", !validation.valid);
        message.classList.toggle("is-success", validation.valid && options.submitted);

        if (!validation.valid) {
            renderEmptySearch(search);
            return false;
        }

        const results = buildFlightOptions(search);
        state.currentResults = results;
        const title = `${search.from} to ${search.to}`;
        const tripText = state.selectedTrip === "round"
            ? `Return ${formatDate(search.returnDate)}`
            : "One way";

        document.getElementById("search-title").textContent = title;
        document.getElementById("search-summary").textContent = `${tripText} · ${search.travelers} traveler${search.travelers === 1 ? "" : "s"} · ${search.cabin}`;
        document.getElementById("search-output").innerHTML = `
            <div class="result-toolbar">
                <strong>${results.length} flight options</strong>
                <span>Sorted by recommended value</span>
            </div>
            <div class="flight-results">
                ${results.map(flightResultCard).join("")}
            </div>
            ${bookingPanel()}
        `;

        bindFlightResults();
        bindBookingForm();
        if (options.submitted) {
            message.textContent = "Showing available flight options.";
        }
        return true;
    }

    function getSearchValues() {
        return {
            from: document.getElementById("from-city").value,
            to: document.getElementById("to-city").value,
            departDate: document.getElementById("depart-date").value,
            returnDate: document.getElementById("return-date").value,
            travelers: Number(document.getElementById("travelers").value || 1),
            cabin: document.getElementById("cabin-class").value
        };
    }

    function validateSearch(search) {
        if (!search.from || !search.to) {
            return { valid: false, message: "Choose both cities to find flights." };
        }
        if (search.from === search.to) {
            return { valid: false, message: "Origin and destination must be different." };
        }
        if (!search.departDate) {
            return { valid: false, message: "Choose a departure date." };
        }
        if (search.travelers < 1 || search.travelers > 9) {
            return { valid: false, message: "Travelers must be between 1 and 9." };
        }
        if (state.selectedTrip === "round" && (!search.returnDate || search.returnDate < search.departDate)) {
            return { valid: false, message: "Choose a return date after departure." };
        }

        return { valid: true, message: "" };
    }

    function renderEmptySearch(search) {
        document.getElementById("search-title").textContent = search.from && search.to ? `${search.from} to ${search.to}` : "Find your flight";
        document.getElementById("search-summary").textContent = "Adjust your search details to preview matching flights.";
        document.getElementById("search-output").innerHTML = `<span class="muted">Your matching flight options will appear here.</span>`;
    }

    function buildFlightOptions(search) {
        const airlines = state.airlines.length ? state.airlines : fallbackAirlines();
        const base = routeBasePrice(search.from, search.to);
        const cabinMultiplier = {
            "Economy": 1,
            "Premium Economy": 1.35,
            "Business": 2.15,
            "First": 3.1
        }[search.cabin] || 1;

        return [0, 1, 2].map((offset) => {
            const airline = airlines[(routeSeed(search.from, search.to) + offset) % airlines.length];
            const departMinutes = 420 + ((routeSeed(search.to, search.from) + offset * 145) % 620);
            const duration = 85 + ((routeSeed(search.from, airline.airlinename || "") + offset * 35) % 540);
            const price = Math.round((base + offset * 48) * cabinMultiplier * search.travelers);

            return {
                id: `${airportCode(search.from)}-${airportCode(search.to)}-${offset}`,
                airline: airline.airlinename || "Safari Partner",
                flightNo: `${(airline.iatacode || "SF").slice(0, 2).toUpperCase()} ${120 + ((routeSeed(search.from, search.to) + offset * 17) % 780)}`,
                departTime: minutesToTime(departMinutes),
                arriveTime: minutesToTime(departMinutes + duration),
                departureDateTime: sqlDateTime(search.departDate, departMinutes),
                arrivalDateTime: sqlDateTime(search.departDate, departMinutes + duration),
                duration: formatDuration(duration),
                stops: offset === 0 ? "Nonstop" : offset === 1 ? "1 stop" : "2 stops",
                price
            };
        });
    }

    function flightResultCard(result) {
        return `
            <article class="flight-card" data-flight-id="${result.id}">
                <div class="flight-main">
                    <span class="airline-logo small">${result.airline.slice(0, 2).toUpperCase()}</span>
                    <div>
                        <h3>${result.airline}</h3>
                        <p>${result.flightNo} · ${result.stops}</p>
                    </div>
                </div>
                <div class="flight-times">
                    <strong>${result.departTime}</strong>
                    <span>${result.duration}</span>
                    <strong>${result.arriveTime}</strong>
                </div>
                <div class="flight-price">
                    <strong>$${result.price}</strong>
                    <span>Total fare</span>
                    <button type="button" class="select-flight">Select</button>
                </div>
            </article>
        `;
    }

    function bindFlightResults() {
        document.querySelectorAll(".flight-card").forEach((card) => {
            card.addEventListener("click", () => selectFlight(card));
        });
    }

    function selectFlight(card) {
        document.querySelectorAll(".flight-card").forEach((item) => item.classList.remove("selected"));
        card.classList.add("selected");
        state.selectedFlightId = card.dataset.flightId;
        state.selectedFlight = state.currentResults.find((result) => result.id === state.selectedFlightId) || null;
        setBookingFormEnabled(Boolean(state.selectedFlight));
        document.getElementById("search-message").textContent = "Flight selected. Continue when passenger details are ready.";
        document.getElementById("search-message").classList.add("is-success");
        document.getElementById("search-message").classList.remove("is-error");
    }

    function bookingPanel() {
        return `
            <form id="booking-form" class="booking-form" autocomplete="on">
                <div class="booking-heading">
                    <div>
                        <h3>Passenger details</h3>
                        <p>Select a flight, then enter passenger and payment details.</p>
                    </div>
                    <span id="booking-status" aria-live="polite">No flight selected</span>
                </div>
                <div class="booking-grid">
                    <label>
                        <span>First name</span>
                        <input id="first-name" name="firstname" type="text" required disabled>
                    </label>
                    <label>
                        <span>Last name</span>
                        <input id="last-name" name="lastname" type="text" required disabled>
                    </label>
                    <label>
                        <span>Email</span>
                        <input id="passenger-email" name="email" type="email" required disabled>
                    </label>
                    <label>
                        <span>Phone</span>
                        <input id="passenger-phone" name="phone" type="tel" required disabled>
                    </label>
                    <label>
                        <span>Payment</span>
                        <select id="payment-method" name="paymentmethod" required disabled>
                            ${paymentOptions()}
                        </select>
                    </label>
                </div>
                <button id="confirm-booking" class="confirm-button" type="submit" disabled>
                    <i class="fa-solid fa-ticket" aria-hidden="true"></i>
                    Confirm booking
                </button>
            </form>
        `;
    }

    function paymentOptions() {
        const methods = state.payments.length
            ? state.payments.map((payment) => payment.methodname).filter(Boolean)
            : ["Card", "M-Pesa", "Cash"];

        return methods.map((method) => `<option value="${escapeAttr(method)}">${method}</option>`).join("");
    }

    function bindBookingForm() {
        const form = document.getElementById("booking-form");
        if (!form) {
            return;
        }

        form.addEventListener("submit", submitBooking);
        setBookingFormEnabled(Boolean(state.selectedFlight));
    }

    function setBookingFormEnabled(isEnabled) {
        const form = document.getElementById("booking-form");
        if (!form) {
            return;
        }

        form.querySelectorAll("input, select, button").forEach((control) => {
            control.disabled = !isEnabled;
        });
        document.getElementById("booking-status").textContent = isEnabled ? "Ready to book" : "No flight selected";
    }

    async function submitBooking(event) {
        event.preventDefault();

        const status = document.getElementById("booking-status");
        if (!state.selectedFlight) {
            status.textContent = "Select a flight first.";
            return;
        }

        const search = getSearchValues();
        const form = event.currentTarget;
        const formData = new FormData(form);

        formData.append("createbooking", "1");
        formData.append("flightid", state.selectedFlight.id);
        formData.append("airline", state.selectedFlight.airline);
        formData.append("fromcity", search.from);
        formData.append("tocity", search.to);
        formData.append("departuretime", state.selectedFlight.departureDateTime);
        formData.append("arrivaltime", state.selectedFlight.arrivalDateTime);
        formData.append("totalamount", state.selectedFlight.price);

        status.textContent = "Saving booking...";
        setBookingSubmitDisabled(true);

        try {
            const response = await fetch(endpoints.bookings, {
                method: "POST",
                body: formData
            });
            const payload = await response.json();

            if (!response.ok || payload.status !== "success") {
                throw new Error(payload.message || "Booking failed.");
            }

            status.textContent = `Booking #${payload.bookingid} confirmed`;
            form.reset();
            document.getElementById("search-message").textContent = "Booking saved successfully.";
            document.getElementById("search-message").classList.add("is-success");
        } catch (error) {
            status.textContent = error.message;
        } finally {
            setBookingSubmitDisabled(false);
        }
    }

    function setBookingSubmitDisabled(isDisabled) {
        const button = document.getElementById("confirm-booking");
        if (button) {
            button.disabled = isDisabled;
        }
    }

    function handleDepartChange() {
        const depart = document.getElementById("depart-date").value;
        const returnInput = document.getElementById("return-date");

        returnInput.min = depart;
        if (returnInput.value && returnInput.value < depart) {
            returnInput.value = depart;
        }
        updateSearchPreview();
    }

    function getCities() {
        return state.cities.length ? state.cities : fallbackCities();
    }

    function fallbackAirlines() {
        return [
            { airlinename: "Safari Airways", iatacode: "SA" },
            { airlinename: "SkyLink Africa", iatacode: "SL" },
            { airlinename: "Global Connect", iatacode: "GC" }
        ];
    }

    function routeBasePrice(from, to) {
        return 180 + (routeSeed(from, to) % 360);
    }

    function routeSeed(from, to) {
        return `${from}${to}`.split("").reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    }

    function airportCode(cityName) {
        const codes = {
            "Nairobi": "NBO",
            "Mombasa": "MBA",
            "Kampala": "KLA",
            "Entebbe": "EBB",
            "Dar es Salaam": "DAR",
            "Zanzibar": "ZNZ",
            "Addis Ababa": "ADD",
            "Kigali": "KGL",
            "New York": "NYC",
            "London": "LON",
            "Dubai": "DXB",
            "Johannesburg": "JNB",
            "Mumbai": "BOM"
        };

        return codes[cityName] || cityName.slice(0, 3).toUpperCase();
    }

    function minutesToTime(minutes) {
        const normalized = minutes % 1440;
        const hours = Math.floor(normalized / 60);
        const mins = normalized % 60;
        return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
    }

    function sqlDateTime(dateValue, minutes) {
        const date = new Date(`${dateValue}T00:00:00`);
        date.setMinutes(date.getMinutes() + minutes);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const mins = String(date.getMinutes()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${mins}:00`;
    }

    function formatDuration(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${String(mins).padStart(2, "0")}m`;
    }

    function formatDate(value) {
        if (!value) {
            return "Flexible";
        }

        return new Intl.DateTimeFormat("en", {
            month: "short",
            day: "numeric",
            year: "numeric"
        }).format(new Date(`${value}T00:00:00`));
    }

    function daysFromNow(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString().slice(0, 10);
    }

    function todayISO() {
        return new Date().toISOString().slice(0, 10);
    }

    function escapeAttr(value) {
        return String(value).replace(/"/g, "&quot;");
    }

    function fallbackCities() {
        return [
            { cityname: "Nairobi", countryname: "Kenya" },
            { cityname: "Dubai", countryname: "United Arab Emirates" },
            { cityname: "London", countryname: "United Kingdom" },
            { cityname: "Kigali", countryname: "Rwanda" },
            { cityname: "Mumbai", countryname: "India" }
        ];
    }
})();
