# MY FITNESS

Aplicação web para acompanhar treinos de musculação, com o objetivo de ganhar massa muscular. Toda em português de Portugal, pensada primeiro para o telemóvel e adaptada a tablet e computador.

## Funcionalidades

- **Início (dashboard):** saudação, data, treino do dia com botão **COMEÇAR TREINO**, resumo e percentagem da semana, peso atual, últimos exercícios, histórico de evolução e objetivo.
- **Os meus treinos:** plano semanal completo (segunda a quinta, domingo opcional, sexta e sábado de descanso) e histórico de treinos, que podes consultar, editar e eliminar.
- **Biblioteca de exercícios:** 23 exercícios, cada um com o seu vídeo demonstrativo, músculo principal, execução correta, erros comuns, séries e repetições e tempo de descanso. Inclui pesquisa e filtros.
- **Modo de treino:** vídeo do exercício atual, registo do peso e das repetições, marcação de cada série, temporizador de descanso automático (com som e vibração), passagem automática para o exercício seguinte, pausa, terminar, progresso em % e resumo final. Se recarregares a página, o treino continua onde ficou.
- **Progresso:** peso (com histórico e gráfico), altura, idade, IMC, frequência semanal, treinos realizados, evolução das cargas por exercício e comparação entre semanas.
- **Alimentação:** registo de refeições (calorias, proteínas, hidratos e gorduras), objetivo diário de proteína e de calorias (calculado a partir dos teus dados e editável), histórico de 14 dias e sugestões de alimentos que adicionas com um toque.
- **Perfil:** nome, idade, altura, peso, objetivo, nível e data de início, todos editáveis. Inclui exportar e importar uma cópia de segurança e apagar todos os dados.

## Vídeos

Cada exercício tem um vídeo individual do YouTube. Os 23 vídeos foram verificados a 21/12/2026: existem, correspondem ao exercício e permitem ser incorporados. Para trocar um vídeo, edita `video.id` em `js/data.js`.

- Os vídeos só carregam quando tocas em ▶. Até lá, só se carrega a miniatura, para a página abrir depressa.
- São incorporados através de `youtube-nocookie.com`, o modo de privacidade reforçada do YouTube.
- Cada cartão tem também a ligação **Abrir no YouTube**, que funciona mesmo que a incorporação falhe.
- Os vídeos estão em inglês. Mostram claramente a execução, mas a explicação escrita de cada cartão está em português.

## Dados

- Os dados ficam guardados no **IndexedDB**, a base de dados do navegador, e mantêm-se quando atualizas ou fechas a página. Se o IndexedDB não estiver disponível, a app usa o `localStorage`.
- Ficam **apenas no dispositivo e no navegador** onde usas a app. Para passar os dados para outro dispositivo, usa **Perfil → Exportar cópia** e depois **Importar cópia** no outro.
- A app não traz nenhum dado fictício: começa por pedir o teu perfil.

## Como executar no computador

A app não precisa de instalação nem de compilação. É HTML, CSS e JavaScript puro, sem dependências. Para os vídeos funcionarem, tem de ser servida por um servidor web: o YouTube bloqueia vídeos incorporados em páginas abertas com duplo clique (`file://`).

**Opção A, com Python:**

```powershell
cd my-fitness
python -m http.server 8080
```

Depois abre <http://localhost:8080> no navegador.

**Opção B, com Node.js:**

```powershell
npx serve my-fitness
```

**Opção C, com o VS Code:** instala a extensão *Live Server*, clica com o botão direito em `index.html` e escolhe **Open with Live Server**.

### Testar no telemóvel na mesma rede Wi-Fi

1. Corre `python -m http.server 8080 --bind 0.0.0.0`.
2. Descobre o IP do computador com `ipconfig` (por exemplo 192.168.1.20).
3. No telemóvel, abre `http://192.168.1.20:8080`.

## Como publicar na internet (grátis)

Como é um site estático, pode ser alojado em qualquer serviço de páginas estáticas. Todos estes servem por HTTPS, que é o necessário para os vídeos e para instalar a app.

**Netlify (mais simples):**

1. Entra em <https://app.netlify.com/drop>.
2. Arrasta a pasta `my-fitness` para a página.
3. Recebes logo um endereço do tipo `https://nome.netlify.app`.

**GitHub Pages:**

1. Cria um repositório e envia o conteúdo da pasta `my-fitness`, com o `index.html` na raiz.
2. Vai a **Settings → Pages → Branch: main / root → Save**.
3. A app fica em `https://utilizador.github.io/repositorio/`.

**Vercel / Cloudflare Pages:** importa o repositório ou carrega a pasta. Não há comando de build e a pasta de saída é a raiz.

### Instalar como app no telemóvel

Depois de publicada, abre o endereço no telemóvel:

- **Android (Chrome):** menu ⋮ → **Instalar app** (ou **Adicionar ao ecrã principal**).
- **iPhone (Safari):** botão Partilhar → **Adicionar ao ecrã principal**.

A app abre em ecrã inteiro e também funciona sem internet, graças ao *service worker*. Só os vídeos precisam de ligação.

**Ao publicar uma nova versão**, altera `CACHE = 'myfitness-v2'` em `sw.js` (por exemplo para `v3`), para os dispositivos receberem os ficheiros novos.

## Estrutura

```
my-fitness/
├── index.html              # estrutura da página e menus
├── manifest.webmanifest    # instalação como app (PWA)
├── sw.js                   # funcionamento offline
├── icons/icon.svg
├── css/styles.css          # identidade visual (mobile-first)
└── js/
    ├── data.js             # exercícios, vídeos, plano semanal, alimentos
    ├── utils.js            # ícones, datas, toasts, janelas, vídeos, gráficos
    ├── db.js               # base de dados (IndexedDB + recurso localStorage)
    ├── store.js            # regras de negócio (treinos, pesos, refeições)
    ├── app.js              # arranque, navegação e configuração inicial
    └── views/              # uma página por ficheiro
        ├── dashboard.js  plan.js  library.js  workout.js
        └── progress.js   nutrition.js  profile.js
```

## Notas

- As sugestões de proteína (≈2 g por kg) e de calorias (fórmula de Mifflin-St Jeor + ~300 kcal) são estimativas gerais. Não substituem um nutricionista ou um médico.
- Os valores dos alimentos são aproximados, por 100 g.
