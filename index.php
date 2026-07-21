<?php
$view = $_GET['view'] ?? '';
$viewClass = in_array($view, ['routes', 'airlines'], true) ? 'view-' . $view : '';
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Safari Flight Booking</title>
    <link rel="stylesheet" href="css/bootstrap.min.css">
    <link rel="stylesheet" href="css/all.css">
    <link rel="stylesheet" href="css/home.css">
</head>
<body class="<?php echo htmlspecialchars($viewClass, ENT_QUOTES, 'UTF-8'); ?>">
    <div class="app-shell">
        <aside class="sidebar">
            <a class="brand" href="index.php">
                <span class="brand-mark"><i class="fa-solid fa-plane-departure" aria-hidden="true"></i></span>
                <span>
                    Safari Flights
                    <small>Travel Portal</small>
                </span>
            </a>

            <nav class="side-nav" aria-label="Primary navigation">
                <a href="index.php">
                    <i class="fa-solid fa-table-columns" aria-hidden="true"></i>
                    Dashboard
                </a>
                <a href="index.php?view=routes" target="_blank" rel="noreferrer">
                    <i class="fa-solid fa-route" aria-hidden="true"></i>
                    Routes
                </a>
                <a class="active" href="#search">
                    <i class="fa-solid fa-plane" aria-hidden="true"></i>
                    Search Flights
                </a>
                <a href="index.php?view=airlines" target="_blank" rel="noreferrer">
                    <i class="fa-solid fa-building-flag" aria-hidden="true"></i>
                    Airlines
                </a>
            </nav>

            <div class="sidebar-action">
                <a href="#search" class="book-button">
                    <i class="fa-solid fa-plus" aria-hidden="true"></i>
                    Book a Flight
                </a>
            </div>

            <div class="sidebar-profile">
                <span class="profile-avatar"><i class="fa-solid fa-user" aria-hidden="true"></i></span>
                <div>
                    <strong>Guest Traveler</strong>
                    <span>guest@safariflights.local</span>
                </div>
                <i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
            </div>
        </aside>

        <main class="portal-main">
            <header class="page-header">
                <div>
                    <p class="eyebrow">Explore</p>
                    <h1>Search Flights</h1>
                    <p>Discover the best flights for your next adventure.</p>
                </div>
                <div class="metric-strip" aria-label="Booking network summary">
                    <span><strong id="city-count">--</strong> Cities</span>
                    <span><strong id="airline-count">--</strong> Airlines</span>
                    <span><strong id="country-count">--</strong> Countries</span>
                </div>
            </header>

            <form id="search" class="search-panel" autocomplete="off">
                <div class="trip-toggle" aria-label="Trip type">
                    <button type="button" class="active" data-trip="round">Round trip</button>
                    <button type="button" data-trip="oneway">One way</button>
                </div>
                <div class="field-grid">
                    <label>
                        <span>From</span>
                        <select id="from-city" name="from"></select>
                    </label>
                    <label>
                        <span>To</span>
                        <select id="to-city" name="to"></select>
                    </label>
                    <button id="swap-cities" class="swap-button" type="button" aria-label="Swap origin and destination">
                        <i class="fa-solid fa-right-left" aria-hidden="true"></i>
                    </button>
                    <label>
                        <span>Depart</span>
                        <input id="depart-date" type="date" name="depart">
                    </label>
                    <label id="return-date-field">
                        <span>Return</span>
                        <input id="return-date" type="date" name="return">
                    </label>
                    <label>
                        <span>Travelers</span>
                        <input id="travelers" type="number" min="1" max="9" value="1" name="travelers">
                    </label>
                    <label>
                        <span>Cabin</span>
                        <select id="cabin-class" name="cabin">
                            <option value="Economy">Economy</option>
                            <option value="Premium Economy">Premium Economy</option>
                            <option value="Business">Business</option>
                            <option value="First">First</option>
                        </select>
                    </label>
                </div>
                <p id="search-message" class="search-message" aria-live="polite"></p>
                <button class="search-button" type="submit">
                    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                    Find flights
                </button>
            </form>

            <section class="results-layout">
                <div>
                    <p class="eyebrow">Today&apos;s search</p>
                    <h2 id="search-title">Start with Nairobi to Dubai</h2>
                    <p id="search-summary">Choose your origin, destination, dates, cabin, and travelers to preview matching route options.</p>
                </div>
                <div id="search-output" class="itinerary-panel">
                    <span class="muted">Your matching route preview will appear here.</span>
                </div>
            </section>

            <section class="section-band route-band" id="routes">
                <div class="section-heading">
                    <p class="eyebrow">Suggested routes</p>
                    <h2>Popular city pairs</h2>
                </div>
                <div id="route-results" class="route-grid" aria-live="polite"></div>
            </section>

            <section class="section-band" id="airlines">
                <div class="section-heading">
                    <p class="eyebrow">Partner airlines</p>
                    <h2>Ready for regional and international trips</h2>
                </div>
                <div id="airline-list" class="airline-grid" aria-live="polite"></div>
            </section>
        </main>
    </div>

    <script src="js/jquery3.7.1.js"></script>
    <script src="js/bootstrap.min.js"></script>
    <script src="js/home.js"></script>
</body>
</html>
