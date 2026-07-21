<?php
require_once("db.php");

class auth {
    private $db;

    public function __construct() {
        $this->db = new db();
        $this->ensureUsersTable();
    }

    public function signup($name, $email, $password) {
        $name = trim($name);
        $email = trim(strtolower($email));

        if ($name === "" || $email === "" || $password === "") {
            throw new InvalidArgumentException("Fill in all signup fields.");
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException("Enter a valid email address.");
        }

        if (strlen($password) < 6) {
            throw new InvalidArgumentException("Password must be at least 6 characters.");
        }

        $existing = $this->db->getRow("SELECT userid FROM users WHERE email = ? LIMIT 1", [$email]);
        if ($existing) {
            throw new InvalidArgumentException("An account with that email already exists.");
        }

        $this->db->execute(
            "INSERT INTO users(fullname, email, passwordhash) VALUES(?, ?, ?)",
            [$name, $email, password_hash($password, PASSWORD_DEFAULT)]
        );

        $this->setSession($this->db->lastInsertId(), $name, $email);

        return [
            "status" => "success",
            "message" => "Account created"
        ];
    }

    public function login($email, $password) {
        $email = trim(strtolower($email));
        $user = $this->db->getRow("SELECT * FROM users WHERE email = ? LIMIT 1", [$email]);

        if (!$user || !password_verify($password, $user['passwordhash'])) {
            throw new InvalidArgumentException("Invalid email or password.");
        }

        $this->setSession($user['userid'], $user['fullname'], $user['email']);

        return [
            "status" => "success",
            "message" => "Logged in"
        ];
    }

    public function logout() {
        unset($_SESSION['user']);
    }

    private function setSession($id, $name, $email) {
        $_SESSION['user'] = [
            "id" => (int) $id,
            "name" => $name,
            "email" => $email
        ];
    }

    private function ensureUsersTable() {
        $this->db->execute(
            "CREATE TABLE IF NOT EXISTS users (
                userid INT(11) NOT NULL AUTO_INCREMENT,
                fullname VARCHAR(160) NOT NULL,
                email VARCHAR(200) NOT NULL,
                passwordhash VARCHAR(255) NOT NULL,
                createdat DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (userid),
                UNIQUE KEY users_email_unique (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci"
        );
    }
}
?>
