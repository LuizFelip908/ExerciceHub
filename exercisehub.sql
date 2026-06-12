CREATE DATABASE IF NOT EXISTS exercisehub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE exercisehub;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE perfil (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  peso DECIMAL(5,2),
  altura DECIMAL(5,2),
  idade INT,
  objetivo VARCHAR(100),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE treinos_realizados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  data DATE NOT NULL,
  tipo_treino VARCHAR(100) NOT NULL,
  duracao INT NOT NULL,
  intensidade ENUM('Baixa', 'Média', 'Alta') NOT NULL,
  equipamento VARCHAR(100) NULL,
  objetivo_sessao VARCHAR(255) NULL,
  carga DECIMAL(8,2) NULL,
  series INT NULL,
  repeticoes INT NULL,
  observacoes TEXT NULL,
  calorias INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE metas (
  id VARCHAR(50) PRIMARY KEY,
  usuario_id INT NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  minutos INT NOT NULL,
  periodo ENUM('weekly', 'monthly') NOT NULL,
  prioridade ENUM('Alta', 'Média', 'Baixa') NOT NULL,
  concluida BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  done_at TIMESTAMP NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Inserção de um utilizador de testes para garantir que o sistema não quebra
INSERT IGNORE INTO usuarios (id, nome, email, senha) VALUES (1, 'Administrador', 'admin@exercisehub.com', '123456');
INSERT IGNORE INTO perfil (usuario_id) VALUES (1);