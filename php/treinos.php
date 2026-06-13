<?php
require_once 'conexao.php';
session_start();
header('Content-Type: application/json');

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents('php://input'), true);
$usuario_id = $_SESSION['user_id'] ?? null;

if (!$usuario_id) {
    echo json_encode(["success" => false, "message" => "Sessão expirada."]);
    exit;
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

if ($action === 'list') {
    try {
        $stmt = $pdo->prepare("SELECT id, data, tipo_treino, duracao, intensidade, observacoes, calorias, equipamento, objetivo_sessao FROM treinos_realizados WHERE usuario_id = ? ORDER BY data DESC");
        $stmt->execute([$usuario_id]);
        $exercises = array_map('buildExerciseItem', $stmt->fetchAll(PDO::FETCH_ASSOC));
        echo json_encode(["success" => true, "exercises" => $exercises]);
    } catch (Exception $e) {
        echo json_encode(["success" => false, "message" => "Erro ao buscar treinos: " . $e->getMessage()]);
    }
} elseif ($action === 'add') {
    if(!empty($data['date']) && !empty($data['type'])) {
        try {
            $sql = "INSERT INTO treinos_realizados 
                    (usuario_id, data, tipo_treino, duracao, intensidade, observacoes, calorias, equipamento, objetivo_sessao) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $usuario_id,
                $data['date'],
                $data['type'],
                $data['duration'] ?? 0,
                $data['intensity'] ?? 'Média',
                $data['notes'] ?? '',
                $data['calories'] ?? 0,
                $data['equip'] ?? 'Corpo Livre',
                $data['sessionGoal'] ?? ''
            ]);
            echo json_encode(["success" => true, "message" => "Treino salvo!"]);
        } catch(Exception $e) {
            echo json_encode(["success" => false, "message" => "Erro ao gravar: " . $e->getMessage()]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Dados incompletos."]);
    }
} elseif ($action === 'update') {
    if (!empty($data['id']) && !empty($data['date']) && !empty($data['type'])) {
        try {
            $stmt = $pdo->prepare("SELECT observacoes, calorias, equipamento, objetivo_sessao FROM treinos_realizados WHERE id = ? AND usuario_id = ?");
            $stmt->execute([$data['id'], $usuario_id]);
            $existing = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$existing) {
                echo json_encode(["success" => false, "message" => "Registro não encontrado."]);
                exit;
            }

            $stmt = $pdo->prepare(
                "UPDATE treinos_realizados SET data = ?, tipo_treino = ?, duracao = ?, intensidade = ?, observacoes = ?, calorias = ?, equipamento = ?, objetivo_sessao = ? WHERE id = ? AND usuario_id = ?"
            );
            $stmt->execute([
                $data['date'],
                $data['type'],
                $data['duration'] ?? 0,
                $data['intensity'] ?? 'Média',
                $data['notes'] ?? $existing['observacoes'],
                $data['calories'] ?? intval($existing['calorias']),
                $data['equip'] ?? $existing['equipamento'],
                $data['sessionGoal'] ?? $existing['objetivo_sessao'],
                $data['id'],
                $usuario_id
            ]);
            echo json_encode(["success" => true, "message" => "Registro atualizado."]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "message" => "Erro ao atualizar: " . $e->getMessage()]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Dados incompletos para atualização."]);
    }
} elseif ($action === 'delete') {
    try {
        $stmt = $pdo->prepare("DELETE FROM treinos_realizados WHERE id = ? AND usuario_id = ?");
        $stmt->execute([$data['id'], $usuario_id]);
        echo json_encode(["success" => true, "message" => "Registro removido."]);
    } catch(Exception $e) {
        echo json_encode(["success" => false, "message" => "Erro ao excluir: " . $e->getMessage()]);
    }
}
?>