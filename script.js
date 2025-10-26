// script.js — versão robusta e com verificações
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    try {
      /* --------------------------
         Elementos (com fallback)
         -------------------------- */
      const getById = (id) => document.getElementById(id) || document.querySelector(`#${id}`);
      const audio = getById("bg-music");
      const playBtn = getById("play-music");
      const timerElement = getById("timer");
      const perguntaDiv = getById("pergunta");
      const opcoesDiv = getById("opcoes");
      const resultado = getById("resultado");
      const botaoSurpresa = getById("mostrarSurpresa");
      const mensagem = getById("mensagemFinal");
      const heartsContainer = getById("hearts");

      // Verifica elementos essenciais e registra aviso sem quebrar execução
      if (!timerElement) console.warn("Elemento #timer não encontrado no DOM.");
      if (!perguntaDiv || !opcoesDiv || !resultado) console.warn("Elementos do quiz faltando.");
      if (!botaoSurpresa || !mensagem || !heartsContainer) console.warn("Elementos da surpresa faltando.");
      if (!audio) console.warn("Elemento de áudio (#bg-music) não encontrado.");

      /* --------------------------
         Música: tenta tocar e mostra botão caso autoplay seja bloqueado
         -------------------------- */
      if (audio) {
        audio.volume = 0.6;
        // Se botão existe, controla a exibição
        if (playBtn) {
          playBtn.addEventListener("click", () => {
            audio.play().then(() => {
              playBtn.style.display = "none";
            }).catch((e) => {
              console.warn("Erro ao tocar áudio após clique:", e);
            });
          });
        }

        // tentar autoplay; se falhar, mostrar o botão (se existir)
        audio.play().then(() => {
          if (playBtn) playBtn.style.display = "none";
        }).catch((err) => {
          // autoplay bloqueado
          if (playBtn) playBtn.style.display = "inline-block";
          console.info("Autoplay do áudio bloqueado pelo navegador. Aguarde clique do usuário.", err);
        });
      }

      /* --------------------------
         Contador (robusto)
         -------------------------- */
      (function initTimer() {
        if (!timerElement) return;

        // Data explícita: new Date(ano, monthIndex(0-based), dia, h, m, s)
        const startDate = new Date(2024, 11, 26, 0, 0, 0); // 26 dezembro 2024

        function formatTimer(diffMs) {
          const segundosTotais = Math.floor(diffMs / 1000);
          const dias = Math.floor(segundosTotais / (60 * 60 * 24));
          const horas = Math.floor((segundosTotais % (60 * 60 * 24)) / (60 * 60));
          const minutos = Math.floor((segundosTotais % (60 * 60)) / 60);
          const segundos = Math.floor(segundosTotais % 60);
          return `${dias} dias, ${horas}h ${minutos}m ${segundos}s`;
        }

        function updateTimer() {
          try {
            const now = new Date();
            const diff = now - startDate;
            if (isNaN(diff)) {
              timerElement.textContent = "Data inválida.";
              console.error("Cálculo do timer falhou: startDate inválida.", startDate);
              return;
            }
            if (diff < 0) {
              timerElement.textContent = "A data ainda não chegou.";
              return;
            }
            timerElement.textContent = formatTimer(diff);
          } catch (err) {
            console.error("Erro em updateTimer:", err);
            timerElement.textContent = "Erro no contador.";
          }
        }

        updateTimer(); // chama imediatamente
        setInterval(updateTimer, 1000);
      })();

      /* --------------------------
         Quiz romântico (limpo e sem vazamentos)
         -------------------------- */
      (function initQuiz() {
        if (!perguntaDiv || !opcoesDiv || !resultado) return;

        const perguntas = [
          {
            pergunta: "Qual foi o dia que começamos a namorar?",
            opcoes: ["26/12/2024", "01/01/2025", "14/02/2025"],
            correta: 0
          },
          {
            pergunta: "Qual é nossa música?",
            opcoes: ["Rosas e Rimas – Sain", "Um Amor Puro - Djavan", "Vagabundo Também Ama - Oriente"],
            correta: 0
          },
          {
            pergunta: "Quantos meses estamos comemorando?",
            opcoes: ["9", "10", "11"],
            correta: 1
          }
          
        ];

        let perguntaAtual = 0;

        function limparOpcoes() {
          opcoesDiv.innerHTML = "";
        }

        function montarOpcoes(p) {
          limparOpcoes();
          p.opcoes.forEach((opcao, i) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-btn";
            btn.textContent = opcao;
            btn.dataset.index = String(i);
            btn.addEventListener("click", () => {
              verificarResposta(parseInt(btn.dataset.index, 10));
            }, { once: true }); // protege contra múltiplos cliques
            opcoesDiv.appendChild(btn);
          });
        }

        function mostrarPergunta() {
          const p = perguntas[perguntaAtual];
          perguntaDiv.textContent = p.pergunta;
          montarOpcoes(p);
        }

        function verificarResposta(indice) {
          try {
            const p = perguntas[perguntaAtual];
            if (indice === p.correta) {
              resultado.textContent = " Muito bem !";
            } else {
              resultado.textContent = "Aiai ";
            }
            perguntaAtual = (perguntaAtual + 1) % perguntas.length;
            setTimeout(() => {
              resultado.textContent = "";
              mostrarPergunta();
            }, 1200);
          } catch (err) {
            console.error("Erro em verificarResposta:", err);
            resultado.textContent = "Erro no quiz.";
          }
        }

        mostrarPergunta();
      })();

      /* --------------------------
         Surpresa + corações (limpeza e toggle seguro)
         -------------------------- */
      (function initSurprise() {
        if (!botaoSurpresa || !mensagem || !heartsContainer) return;

        // Garante que as classes iniciais existam
        mensagem.classList.add("hidden");
        mensagem.classList.remove("show");

        botaoSurpresa.addEventListener("click", () => {
          try {
            // Toggle da mensagem com transição
            const wasHidden = mensagem.classList.contains("hidden");
            if (wasHidden) {
              mensagem.classList.remove("hidden");
              // força reflow para garantir a transição CSS
              // eslint-disable-next-line no-unused-expressions
              mensagem.offsetWidth;
              mensagem.classList.add("show");
            } else {
              mensagem.classList.remove("show");
              // quando terminar a transição, esconde
              setTimeout(() => mensagem.classList.add("hidden"), 600);
            }

            // spawn de corações
            spawnHearts(12);
          } catch (err) {
            console.error("Erro no handler da surpresa:", err);
          }
        });

        function spawnHearts(n) {
          for (let i = 0; i < n; i++) {
            const heart = document.createElement("div");
            heart.className = "heart";
            const left = Math.random() * 90; // em %
            const delay = Math.random() * 0.8;
            const duration = 2.0 + Math.random() * 2.0;
            heart.style.left = `${left}%`;
            heart.style.animationDelay = `${delay}s`;
            heart.style.animationDuration = `${duration}s`;
            heart.style.opacity = `${0.8 + Math.random() * 0.2}`;

            // adiciona e remove ao terminar a animação
            heartsContainer.appendChild(heart);
            heart.addEventListener("animationend", () => {
              heart.remove();
            }, { once: true });

            // safety: remove após duration+delay+0.5s caso animationend não seja chamado
            setTimeout(() => {
              if (heart.parentNode) heart.remove();
            }, (duration + delay + 0.6) * 1000);
          }
        }
      })();

      console.info("script.js carregado com sucesso (versão robusta).");
    } catch (fatalErr) {
      console.error("Erro fatal ao inicializar script.js:", fatalErr);
    }
  });
})();