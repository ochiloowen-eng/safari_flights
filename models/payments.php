<?php
require_once("db.php");

class payment {
    private $db;

    public function __construct() {
        $this->db = new db();
    }

    public function savepayment($id, $name) {
        if ((int) $id === 0) {
            return $this->db->execute("INSERT INTO paymentmethods(methodname) VALUES(?)", [$name]);
        }

        return $this->db->execute("UPDATE paymentmethods SET methodname = ? WHERE paymentmethodid = ?", [$name, $id]);
    }

    public function getpayments() {
        return $this->db->getJSON("SELECT * FROM paymentmethods ORDER BY methodname");
    }

    public function deletepayment($id) {
        return $this->db->execute("DELETE FROM paymentmethods WHERE paymentmethodid = ?", [$id]);
    }
}
?>
