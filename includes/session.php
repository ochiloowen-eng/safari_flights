<?php
$sessionPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . "tmp";
if (is_dir($sessionPath) && session_status() === PHP_SESSION_NONE) {
    session_save_path($sessionPath);
    session_start();
}
?>
