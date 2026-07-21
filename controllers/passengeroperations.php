<?php
require_once("../models/passengers.php");
header("Content-Type: application/json");

$passenger = new passenger();

if (isset($_POST['savepassenger'])) {
    echo json_encode(["success" => $passenger->savepassenger(
        $_POST['passengerid'] ?? 0,
        $_POST['firstname'] ?? "",
        $_POST['lastname'] ?? "",
        $_POST['email'] ?? "",
        $_POST['phone'] ?? ""
    )]);
    exit;
}
if (isset($_GET['getpassengers'])) { echo $passenger->getpassengers(); exit; }
if (isset($_GET['getpassengerdetails'])) { echo $passenger->getpassengerdetails($_GET['passengerid'] ?? 0); exit; }
if (isset($_POST['deletepassenger'])) { echo json_encode(["success" => $passenger->deletepassenger($_POST['passengerid'] ?? 0)]); exit; }

echo json_encode(["error" => "Invalid request"]);
?>
