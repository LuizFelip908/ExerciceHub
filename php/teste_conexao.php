<?php

$host = "localhost";
$user = "root";
$password = "";
$database = "exercisehub";

$conexao = new mysqli($host, $user, $password, $database);

if ($conexao->connect_error) {
    die("Erro: " . $conexao->connect_error);
}

echo "Conexão realizada com sucesso!";
?>