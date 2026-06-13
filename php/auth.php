<?php
require_once 'conexao.php';
session_start();
header('Content-Type: application/json');

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents('php://input'), true);

function buildResponseUser(array $user): array {
    return [
        'id' => $user['id'],
        'name' => $user['nome'],
        'email' => $user['email']
    ];
}

function buildResponseProfile(array $profile = []): array {
    return [
        'weight' => isset($profile['peso']) ? floatval($profile['peso']) : null,
        'height' => isset($profile['altura']) ? floatval($profile['altura']) : null,
        'age' => isset($profile['idade']) ? intval($profile['idade']) : null,
        'goal' => $profile['objetivo'] ?? null
    ];
}

function buildExerciseItem(array $row): array {
    return [
        'id' => intval($row['id']),
        'date' => $row['data'],
        'type' => $row['tipo_treino'],
        'duration' => intval($row['duracao']),
        'intensity' => $row['intensidade'],
        'notes' => $row['observacoes'] ?? '',
        'calories' => intval($row['calorias']),
        'equip' => $row['equipamento'] ?? '',
        'sessionGoal' => $row['objetivo_sessao'] ?? ''
    ];
}

function buildGoalItem(array $row): array {
    return [
        'id' => $row['id'],
        'desc' => $row['descricao'],
        'min' => intval($row['minutos']),
        'period' => $row['periodo'],
        'priority' => $row['prioridade'],
        'done' => boolval($row['concluida']),
        'createdAt' => $row['created_at'],
        'doneAt' => $row['done_at']
    ];
}

function getUserData(PDO $pdo, int $userId): array {
    $stmt = $pdo->prepare("SELECT id, nome, email FROM usuarios WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    $stmt = $pdo->prepare("SELECT peso, altura, idade, objetivo FROM perfil WHERE usuario_id = ?");
    $stmt->execute([$userId]);
    $profile = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

    $stmt = $pdo->prepare("SELECT id, data, tipo_treino, duracao, intensidade, observacoes, calorias, equipamento, objetivo_sessao FROM treinos_realizados WHERE usuario_id = ? ORDER BY data DESC");
    $stmt->execute([$userId]);
    $exercises = array_map('buildExerciseItem', $stmt->fetchAll(PDO::FETCH_ASSOC));

    $stmt = $pdo->prepare("SELECT id, descricao, minutos, periodo, prioridade, concluida, created_at, done_at FROM metas WHERE usuario_id = ? ORDER BY created_at DESC");
    $stmt->execute([$userId]);
    $goals = array_map('buildGoalItem', $stmt->fetchAll(PDO::FETCH_ASSOC));

    return [
        'user' => buildResponseUser($user),
        'profile' => buildResponseProfile($profile),
        'exercises' => $exercises,
        'goals' => $goals,
        'favorites' => []
    ];
}

if ($action === 'register') {
    try {
        $stmt = $pdo->prepare("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)");
        $stmt->execute([$data['name'], $data['email'], $data['password']]);
        $userId = intval($pdo->lastInsertId());
        $pdo->prepare("INSERT INTO perfil (usuario_id) VALUES (?)")->execute([$userId]);
        $_SESSION['user_id'] = $userId;
        $response = getUserData($pdo, $userId);
        echo json_encode(['success' => true] + $response);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'E-mail já cadastrado.']);
    }
} elseif ($action === 'login') {
    $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE email = ? AND senha = ?");
    $stmt->execute([$data['email'], $data['password']]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($user) {
        $_SESSION['user_id'] = intval($user['id']);
        $response = getUserData($pdo, intval($user['id']));
        echo json_encode(['success' => true] + $response);
    } else {
        echo json_encode(['success' => false, 'message' => 'Credenciais inválidas.']);
    }
} elseif ($action === 'check') {
    if (isset($_SESSION['user_id'])) {
        $userId = intval($_SESSION['user_id']);
        $response = getUserData($pdo, $userId);
            // Retorna sucesso e os dados para preencher as variáveis globais do JS
        echo json_encode(array_merge(['success' => true], $response));
    } else {
        echo json_encode(['success' => false, 'message' => 'Usuário não autenticado.', 'logged' => false]);
    }
} elseif ($action === 'logout') {
    session_unset();
    session_destroy();
    echo json_encode(['success' => true]);
}
?>