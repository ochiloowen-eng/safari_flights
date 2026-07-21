# Safari Flights Data Dictionary

This data dictionary describes the database tables used by the Safari Flights web application. The main schema is defined in `database/database.sql`; the `users` table is created automatically by `models/auth.php` when authentication is used.

## Database

- Name: `expediaflightbooking`
- Engine: InnoDB
- Character set: `utf8mb4`
- Collation: `utf8mb4_general_ci`

## Entity Relationship Summary

- `countries` stores country records.
- `cities` belongs to `countries`.
- `airports` belongs to `cities`.
- `airlines` can belong to a home `countries` record.
- `flights` belongs to one `airlines` record and references departure and arrival `airports`.
- `passengers` stores passenger contact information.
- `paymentmethods` stores available payment methods.
- `flightbooking` links a `passengers` record to a `flights` record and a `paymentmethods` record.
- `traveldocuments` belongs to `passengers`.
- `users` stores application login accounts.

## Table: `countries`

Stores countries used for airline home countries and city locations.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `countryid` | `int(11)` | No | Primary key | Auto increment | Unique country identifier. |
| `countryname` | `varchar(200)` | No |  |  | Country name. |
| `countrycode` | `varchar(10)` | No |  |  | Short country code or abbreviation. |

## Table: `cities`

Stores cities and connects each city to a country.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `cityid` | `int(11)` | No | Primary key | Auto increment | Unique city identifier. |
| `cityname` | `varchar(200)` | No |  |  | City name. |
| `countryid` | `int(11)` | Yes | Foreign key | `NULL` | Country where the city is located. References `countries.countryid`. |

## Table: `airports`

Stores airport details and links each airport to a city.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `airportid` | `int(11)` | No | Primary key | Auto increment | Unique airport identifier. |
| `airportname` | `varchar(200)` | No |  |  | Full airport name. |
| `iatacode` | `varchar(10)` | Yes |  | `NULL` | Airport IATA code such as `NBO` or `JFK`. |
| `cityid` | `int(11)` | Yes | Foreign key | `NULL` | City where the airport is located. References `cities.cityid`. |

## Table: `airlines`

Stores airline information shown and managed by the application.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `airlineid` | `int(11)` | No | Primary key | Auto increment | Unique airline identifier. |
| `airlinename` | `varchar(200)` | No |  |  | Airline name. |
| `iatacode` | `varchar(50)` | Yes |  | `NULL` | Airline IATA code such as `KQ` or `EK`. |
| `airlinelogo` | `varchar(255)` | Yes |  | `NULL` | Logo file name or path. |
| `homecountryid` | `int(11)` | Yes | Foreign key | `NULL` | Airline home country. References `countries.countryid`. |
| `email` | `varchar(255)` | Yes |  | `NULL` | Airline contact email. |
| `website` | `varchar(255)` | Yes |  | `NULL` | Airline website URL. |

## Table: `flights`

Stores scheduled flights, routes, times, and prices.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `flightid` | `int(11)` | No | Primary key | Auto increment | Unique flight identifier. |
| `airlineid` | `int(11)` | Yes | Foreign key | `NULL` | Airline operating the flight. References `airlines.airlineid`. |
| `departureairportid` | `int(11)` | Yes | Foreign key | `NULL` | Departure airport. References `airports.airportid`. |
| `arrivalairportid` | `int(11)` | Yes | Foreign key | `NULL` | Arrival airport. References `airports.airportid`. |
| `departuretime` | `datetime` | Yes |  | `NULL` | Date and time when the flight departs. |
| `arrivaltime` | `datetime` | Yes |  | `NULL` | Date and time when the flight arrives. |
| `price` | `decimal(10,2)` | Yes |  | `NULL` | Flight price. |

## Table: `flightclasses`

Stores available flight class names and descriptions.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `classid` | `int(11)` | No | Primary key | Auto increment | Unique class identifier. |
| `classname` | `varchar(100)` | No |  |  | Flight class name, for example Economy or Business. |
| `description` | `varchar(255)` | Yes |  | `NULL` | Short description of the class. |

## Table: `passengers`

Stores passenger contact details.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `passengerid` | `int(11)` | No | Primary key | Auto increment | Unique passenger identifier. |
| `firstname` | `varchar(100)` | Yes |  | `NULL` | Passenger first name. |
| `lastname` | `varchar(100)` | Yes |  | `NULL` | Passenger last name. |
| `email` | `varchar(200)` | Yes |  | `NULL` | Passenger email address. |
| `phonenumber` | `varchar(50)` | Yes |  | `NULL` | Passenger phone number. |

## Table: `paymentmethods`

Stores payment method options.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `paymentmethodid` | `int(11)` | No | Primary key | Auto increment | Unique payment method identifier. |
| `methodname` | `varchar(100)` | Yes |  | `NULL` | Payment method name. |

## Table: `flightbooking`

Stores flight booking records and links passengers, flights, and payment methods.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `bookingid` | `int(11)` | No | Primary key | Auto increment | Unique booking identifier. |
| `passengerid` | `int(11)` | Yes | Foreign key | `NULL` | Passenger who made the booking. References `passengers.passengerid`. |
| `flightid` | `int(11)` | Yes | Foreign key | `NULL` | Booked flight. References `flights.flightid`. |
| `bookingdate` | `datetime` | Yes |  | `current_timestamp()` | Date and time when the booking was created. |
| `paymentmethodid` | `int(11)` | Yes | Foreign key | `NULL` | Selected payment method. References `paymentmethods.paymentmethodid`. |
| `totalamount` | `decimal(10,2)` | Yes |  | `NULL` | Total booking amount. |
| `status` | `varchar(50)` | Yes |  | `NULL` | Booking status such as pending, confirmed, or cancelled. |

## Table: `traveldocuments`

Stores passenger travel document details.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `documentid` | `int(11)` | No | Primary key | Auto increment | Unique travel document identifier. |
| `passengerid` | `int(11)` | Yes | Foreign key | `NULL` | Passenger who owns the document. References `passengers.passengerid`. |
| `documenttype` | `varchar(50)` | Yes |  | `NULL` | Type of document, for example passport or national ID. |
| `documentnumber` | `varchar(100)` | Yes |  | `NULL` | Travel document number. |
| `expirydate` | `date` | Yes |  | `NULL` | Document expiry date. |

## Table: `users`

Stores application accounts for signup and login. This table is created by the PHP authentication model if it does not already exist.

| Field | Type | Null | Key | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `userid` | `int(11)` | No | Primary key | Auto increment | Unique user account identifier. |
| `fullname` | `varchar(160)` | No |  |  | User full name. |
| `email` | `varchar(200)` | No | Unique key |  | User email address used for login. |
| `passwordhash` | `varchar(255)` | No |  |  | Secure hash of the user's password. |
| `createdat` | `datetime` | Yes |  | `CURRENT_TIMESTAMP` | Date and time when the user account was created. |

## Foreign Key Reference

| Table | Field | References |
| --- | --- | --- |
| `airlines` | `homecountryid` | `countries.countryid` |
| `airports` | `cityid` | `cities.cityid` |
| `cities` | `countryid` | `countries.countryid` |
| `flightbooking` | `passengerid` | `passengers.passengerid` |
| `flightbooking` | `flightid` | `flights.flightid` |
| `flightbooking` | `paymentmethodid` | `paymentmethods.paymentmethodid` |
| `flights` | `airlineid` | `airlines.airlineid` |
| `flights` | `departureairportid` | `airports.airportid` |
| `flights` | `arrivalairportid` | `airports.airportid` |
| `traveldocuments` | `passengerid` | `passengers.passengerid` |

## Notes

- Some stored procedures in `database/database.sql` reference older singular or differently named tables such as `Airline`, `City`, `Country`, and `Bookingclass`. The table dictionary above documents the active `CREATE TABLE` statements and the runtime `users` table.
- Several columns allow `NULL`; the application should validate required user input before saving records.
