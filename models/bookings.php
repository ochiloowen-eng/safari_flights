<?php
require_once("db.php");

class booking {
    private $db;

    public function __construct() {
        $this->db = new db();
    }

    public function createbooking($data) {
        $this->validateBookingData($data);

        $passengerId = $this->createPassenger(
            $data['firstname'],
            $data['lastname'],
            $data['email'],
            $data['phone']
        );

        $paymentMethodId = $this->ensurePaymentMethod($data['paymentmethod']);
        $flightId = $this->ensureFlight($data);
        $amount = (float) $data['totalamount'];

        $this->db->execute(
            "INSERT INTO flightbooking(passengerid, flightid, paymentmethodid, totalamount, status)
             VALUES(?, ?, ?, ?, ?)",
            [$passengerId, $flightId, $paymentMethodId, $amount, "Confirmed"]
        );

        return [
            "status" => "success",
            "message" => "Booking confirmed",
            "bookingid" => $this->db->lastInsertId(),
            "passengerid" => $passengerId,
            "flightid" => $flightId
        ];
    }

    public function savebooking($id, $passengerid, $flightid, $paymentmethodid, $amount, $status) {
        return $this->db->execute(
            "CALL sp_savebooking(?, ?, ?, ?, ?, ?)",
            [$id, $passengerid, $flightid, $paymentmethodid, $amount, $status]
        );
    }

    public function getbookings() {
        return $this->db->getJSON(
            "SELECT b.*, p.firstname, p.lastname, p.email, f.departuretime, f.arrivaltime,
                    a.airlinename, pm.methodname
             FROM flightbooking b
             LEFT JOIN passengers p ON b.passengerid = p.passengerid
             LEFT JOIN flights f ON b.flightid = f.flightid
             LEFT JOIN airlines a ON f.airlineid = a.airlineid
             LEFT JOIN paymentmethods pm ON b.paymentmethodid = pm.paymentmethodid
             ORDER BY b.bookingid DESC"
        );
    }

    public function getbookingdetails($id) {
        return $this->db->getJSON(
            "SELECT b.*, p.firstname, p.lastname, p.email, p.phonenumber, f.departuretime,
                    f.arrivaltime, f.price, a.airlinename, pm.methodname
             FROM flightbooking b
             LEFT JOIN passengers p ON b.passengerid = p.passengerid
             LEFT JOIN flights f ON b.flightid = f.flightid
             LEFT JOIN airlines a ON f.airlineid = a.airlineid
             LEFT JOIN paymentmethods pm ON b.paymentmethodid = pm.paymentmethodid
             WHERE b.bookingid = ?",
            [$id]
        );
    }

    public function deletebooking($id) {
        return $this->db->execute("DELETE FROM flightbooking WHERE bookingid = ?", [$id]);
    }

    private function validateBookingData($data) {
        $required = [
            "firstname", "lastname", "email", "phone", "paymentmethod",
            "airline", "fromcity", "tocity", "departuretime", "arrivaltime", "totalamount"
        ];

        foreach ($required as $field) {
            if (!isset($data[$field]) || trim((string) $data[$field]) === "") {
                throw new InvalidArgumentException("Missing field: " . $field);
            }
        }

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException("Enter a valid email address.");
        }
    }

    private function createPassenger($first, $last, $email, $phone) {
        $this->db->execute(
            "INSERT INTO passengers(firstname, lastname, email, phonenumber) VALUES(?, ?, ?, ?)",
            [$first, $last, $email, $phone]
        );
        return $this->db->lastInsertId();
    }

    private function ensurePaymentMethod($methodName) {
        $existing = $this->db->getRow(
            "SELECT paymentmethodid FROM paymentmethods WHERE methodname = ? LIMIT 1",
            [$methodName]
        );

        if ($existing) {
            return (int) $existing['paymentmethodid'];
        }

        $this->db->execute("INSERT INTO paymentmethods(methodname) VALUES(?)", [$methodName]);
        return $this->db->lastInsertId();
    }

    private function ensureFlight($data) {
        if (!empty($data['flightid']) && ctype_digit((string) $data['flightid'])) {
            $existing = $this->db->getRow("SELECT flightid FROM flights WHERE flightid = ? LIMIT 1", [$data['flightid']]);
            if ($existing) {
                return (int) $existing['flightid'];
            }
        }

        $airlineId = $this->findAirlineId($data['airline']);
        $departureAirportId = $this->findAirportIdByCity($data['fromcity']);
        $arrivalAirportId = $this->findAirportIdByCity($data['tocity']);

        $this->db->execute(
            "INSERT INTO flights(airlineid, departureairportid, arrivalairportid, departuretime, arrivaltime, price)
             VALUES(?, ?, ?, ?, ?, ?)",
            [
                $airlineId,
                $departureAirportId,
                $arrivalAirportId,
                $data['departuretime'],
                $data['arrivaltime'],
                (float) $data['totalamount']
            ]
        );

        return $this->db->lastInsertId();
    }

    private function findAirlineId($airlineName) {
        $row = $this->db->getRow("SELECT airlineid FROM airlines WHERE airlinename = ? LIMIT 1", [$airlineName]);
        if ($row) {
            return (int) $row['airlineid'];
        }

        $this->db->execute("INSERT INTO airlines(airlinename) VALUES(?)", [$airlineName]);
        return $this->db->lastInsertId();
    }

    private function findAirportIdByCity($cityName) {
        $row = $this->db->getRow(
            "SELECT ap.airportid
             FROM airports ap
             INNER JOIN cities c ON ap.cityid = c.cityid
             WHERE c.cityname = ?
             ORDER BY ap.airportid
             LIMIT 1",
            [$cityName]
        );

        if (!$row) {
            throw new InvalidArgumentException("No airport found for " . $cityName . ".");
        }

        return (int) $row['airportid'];
    }
}
?>
