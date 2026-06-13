<?php
require_once 'db.php';
if (!isset($_SESSION['user_id'])) exit(json_encode(['success' => false]));

$userId = $_SESSION['user_id'];
$action = $_GET['action'] ?? '';

if ($action === 'load_all') {
    // Carrega Perfil
    $stmt = $pdo->prepare("SELECT * FROM profiles WHERE user_id = ?");
    $stmt->execute([$userId]);
    $profile = $stmt->fetch();

    // Carrega Treinos
    $stmt = $pdo->prepare("SELECT * FROM workouts WHERE user_id = ? ORDER BY date DESC");
    $stmt->execute([$userId]);
    $exercises = $stmt->fetchAll();

    // Carrega Metas
    $stmt = $pdo->prepare("SELECT * FROM goals WHERE user_id = ?");
    $stmt->execute([$userId]);
    $goals = $stmt->fetchAll();

    echo json_encode(['success' => true, 'profile' => $profile, 'exercises' => $exercises, 'goals' => $goals]);
}
?>