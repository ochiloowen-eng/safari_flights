<?php
require_once("db.php");

class flight {
    private $db;

    public function __construct() {
        $this->db = new db();
    }

    public function saveflight($id, $airlineid, $departureairportid, $arrivalairportid, $departuretime, $arrivaltime, $price) {
        if ((int) $id === 0) {
            return $this->db->execute(
                "INSERT INTO flights(airlineid, departureairportid, arrivalairportid, departuretime, arrivaltime, price)
                 VALUES(?, ?, ?, ?, ?, ?)",
                [$airlineid, $departureairportid, $arrivalairportid, $departuretime, $arrivaltime, $price]
            );
        }

        return $this->db->execute(
            "UPDATE flights
             SET airlineid = ?, departureairportid = ?, arrivalairportid = ?, departuretime = ?, arrivaltime = ?, price = ?
             WHERE flightid = ?",
            [$airlineid, $departureairportid, $arrivalairportid, $departuretime, $arrivaltime, $price, $id]
        );
    }

    public function getflights() {
        return $this->db->getJSON(
            "SELECT f.*, a.airlinename,
                    da.airportname AS departureairport, da.iatacode AS departurecode,
                    aa.airportname AS arrivalairport, aa.iatacode AS arrivalcode
             FROM flights f
             LEFT JOIN airlines a ON f.airlineid = a.airlineid
             LEFT JOIN airports da ON f.departureairportid = da.airportid
             LEFT JOIN airports aa ON f.arrivalairportid = aa.airportid
             ORDER BY f.departuretime DESC"
        );
    }

    public function getflightdetails($id) {
        return $this->db->getJSON(
            "SELECT f.*, a.airlinename,
                    da.airportname AS departureairport, da.iatacode AS departurecode,
                    aa.airportname AS arrivalairport, aa.iatacode AS arrivalcode
             FROM flights f
             LEFT JOIN airlines a ON f.airlineid = a.airlineid
             LEFT JOIN airports da ON f.departureairportid = da.airportid
             LEFT JOIN airports aa ON f.arrivalairportid = aa.airportid
             WHERE f.flightid = ?",
            [$id]
        );
    }

    public function deleteflight($id) {
        return $this->db->execute("DELETE FROM flights WHERE flightid = ?", [$id]);
    }
}
?>
