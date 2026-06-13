# ExerciseHub 🏋️‍♂️

O **ExerciseHub** é uma aplicação Full-Stack desenvolvida para a gestão e acompanhamento de rotinas de treino físico. O sistema permite aos utilizadores registar treinos, definir metas, consultar uma biblioteca de exercícios e visualizar um mapa muscular interativo.

## 🚀 Tecnologias Utilizadas

- **Front-end:** HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5.3, Chart.js (Gráficos) e Toastr.js (Notificações).
- **Back-end:** PHP 8.x (Arquitetura Procedural com PDO).
- **Banco de Dados:** MySQL (MariaDB).
- **Servidor Local:** XAMPP (Apache).

## 🛠️ Pré-requisitos

Para executar este projeto, precisará de:
1. **XAMPP** instalado.
2. Navegador moderno (Chrome, Edge ou Firefox).
3. Iniciar os módulos **Apache** e **MySQL** no XAMPP Control Panel.

## 📦 Instalação e Configuração

1. **Diretório do Projeto:**
   Coloque a pasta `ExerciceHub Refeito` dentro do diretório `htdocs` do seu XAMPP:
   `C:\xampp\htdocs\ExerciceHub Refeito\`

2. **Configurar o Banco de Dados:**
   - Aceda ao `http://localhost/phpmyadmin`.
   - Crie uma base de dados chamada `exercisehub`.
   - Importe o ficheiro `exercisehub.sql` localizado na raiz do projeto.

3. **Acesso ao Sistema:**
   - Abra o navegador e aceda a: `http://localhost/ExerciceHub Refeito/`
   - Pode utilizar as credenciais de teste já inseridas no banco:
     - **Login:** `admin@exercisehub.com`
     - **Senha:** `123456`

## 📁 Estrutura do Projeto

- `ExerciceHUB.html`: Interface principal (Single Page Application).
- `index.php`: Ponto de entrada que carrega a interface.
- `/php`: Scripts de backend (autenticação, conexão e gestão de treinos).
- `/js`: Módulos de lógica (core, mapa muscular, histórico, metas, etc).
- `/css`: Estilos organizados por módulos.
- `exercisehub.sql`: Script de criação das tabelas e dados iniciais.

## 📝 Funcionalidades Principais

- Autenticação completa (Login/Cadastro).
- Registro de treinos com cálculo de calorias e intensidade.
- Histórico com filtros e edição.
- Sistema de Metas semanais e mensais.
- Mapa Muscular interativo para consulta de exercícios.

---
**Desenvolvido por:** Luiz Felipe Almeida Silva - ADS SENAI FATESG