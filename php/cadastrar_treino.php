<?php
require_once 'conexao.php';
session_start();

$data = json_decode(file_get_contents('php://input'), true);
$usuario_id = $_SESSION['user_id'] ?? null;

if (!$usuario_id) {
    echo json_encode(["success" => false, "message" => "Sessão expirada."]);
    exit;
}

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
    echo json_encode(["success" => false, "message" => "Dados obrigatórios faltando."]);
}
?>