<?php
require_once("db.php");

class passenger {
    private $db;

    public function __construct() {
        $this->db = new db();
    }

    public function savepassenger($id, $first, $last, $email, $phone) {
        if ((int) $id === 0) {
            return $this->db->execute(
                "INSERT INTO passengers(firstname, lastname, email, phonenumber) VALUES(?, ?, ?, ?)",
                [$first, $last, $email, $phone]
            );
        }

        return $this->db->execute(
            "UPDATE passengers SET firstname = ?, lastname = ?, email = ?, phonenumber = ? WHERE passengerid = ?",
            [$first, $last, $email, $phone, $id]
        );
    }

    public function getpassengers() {
        return $this->db->getJSON("SELECT * FROM passengers ORDER BY passengerid DESC");
    }

    public function getpassengerdetails($id) {
        return $this->db->getJSON("SELECT * FROM passengers WHERE passengerid = ?", [$id]);
    }

    public function deletepassenger($id) {
        return $this->db->execute("DELETE FROM passengers WHERE passengerid = ?", [$id]);
    }
}
?>
