/* MY FITNESS — dados estáticos: exercícios, vídeos e plano semanal.
   Todos os vídeos foram verificados no YouTube (oEmbed) a 21/12/2026:
   existem, correspondem ao exercício e permitem incorporação. */
window.MF = window.MF || {};

MF.EXERCISES = {
  'supino-maquina': {
    name: 'Supino na máquina', muscle: 'Peitoral', secondary: 'Tríceps, deltoide anterior', group: 'Peito', rest: 90, type: 'reps',
    video: { id: 'P8Hx90LdGH4', title: 'How to Use the Chest Press Machine (Proper Form)', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Ajusta o banco para que as pegas fiquem à altura do meio do peito. Mantém as costas e as omoplatas encostadas e ligeiramente retraídas. Empurra até quase estender os braços e regressa de forma controlada (2–3 s) até sentires o peito alongar.',
    mistakes: ['Afastar as costas ou os ombros do encosto', 'Bloquear os cotovelos com impacto no final', 'Cotovelos demasiado abertos (a 90°), sobrecarregando os ombros', 'Amplitude curta ou descida sem controlo']
  },
  'supino-inclinado-halteres': {
    name: 'Supino inclinado com halteres', muscle: 'Peitoral superior', secondary: 'Deltoide anterior, tríceps', group: 'Peito', rest: 90, type: 'reps',
    video: { id: 'IP4oeKh1Sd4', title: 'How to do the INCLINE DUMBBELL BENCH PRESS! | 2 Minute Tutorial', channel: 'Max Euceda', lang: 'EN' },
    how: 'Banco inclinado a 30–45°. Pés firmes no chão, omoplatas juntas. Desce os halteres de forma controlada até à linha do peito, com os cotovelos a cerca de 45–60° do tronco, e empurra para cima juntando ligeiramente os halteres.',
    mistakes: ['Inclinação excessiva do banco (passa a ser exercício de ombro)', 'Bater os halteres no topo', 'Arquear demasiado a lombar', 'Descer depressa e “ressaltar” no fundo']
  },
  'peck-deck': {
    name: 'Peck Deck (abertura)', muscle: 'Peitoral', secondary: 'Deltoide anterior', group: 'Peito', rest: 60, type: 'reps',
    video: { id: '3jYo5cMU3d4', title: 'The Chest PEC DEC FLY | Exercise Form Guide', channel: 'Max Euceda', lang: 'EN' },
    how: 'Ajusta o assento para que as pegas fiquem à altura do peito. Cotovelos ligeiramente fletidos e fixos. Junta os braços à frente num arco, contrai o peito 1 s e abre devagar até sentir um alongamento confortável.',
    mistakes: ['Abrir demasiado atrás, forçando o ombro', 'Dobrar e esticar os cotovelos durante o movimento', 'Usar impulso em vez de contração', 'Assento demasiado alto ou baixo']
  },
  'desenvolvimento-ombros': {
    name: 'Desenvolvimento de ombros', muscle: 'Deltoides', secondary: 'Tríceps, trapézio superior', group: 'Ombros', rest: 90, type: 'reps',
    video: { id: '3R14MnZbcpw', title: 'How to PROPERLY Shoulder Machine Press (LEARN FAST)', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Sentado com as costas apoiadas, pegas à altura dos ombros. Empurra para cima sem bloquear os cotovelos e desce controlado até as mãos ficarem perto da altura do queixo. Mantém o abdómen contraído.',
    mistakes: ['Arquear a lombar para empurrar mais peso', 'Bloquear os cotovelos no topo', 'Descer só metade do movimento', 'Encolher os ombros em direção às orelhas']
  },
  'elevacao-lateral': {
    name: 'Elevação lateral', muscle: 'Deltoide lateral', secondary: 'Trapézio superior', group: 'Ombros', rest: 60, type: 'reps',
    video: { id: 'PzsMitRdI_8', title: 'How to do the DUMBBELL LATERAL RAISE! | 2 Minute Tutorial', channel: 'Max Euceda', lang: 'EN' },
    how: 'De pé, halteres ao lado do corpo, cotovelos ligeiramente fletidos. Eleva os braços para os lados até à altura dos ombros, liderando com os cotovelos, e desce devagar. Usa carga moderada.',
    mistakes: ['Balançar o tronco para levantar o peso', 'Subir acima da linha dos ombros', 'Encolher os ombros (trabalha o trapézio)', 'Carga excessiva com amplitude reduzida']
  },
  'triceps-polia': {
    name: 'Tríceps na polia', muscle: 'Tríceps', secondary: '—', group: 'Braços', rest: 60, type: 'reps',
    video: { id: '-zLyUAo1gMw', title: 'How to do the CABLE TRICEP PUSHDOWN! | 2 Minute Tutorial', channel: 'Max Euceda', lang: 'EN' },
    how: 'De frente para a polia alta, cotovelos colados ao tronco. Empurra a barra/corda para baixo até estender totalmente os braços, contrai 1 s e regressa até cerca de 90° sem mexer os cotovelos.',
    mistakes: ['Afastar os cotovelos do corpo', 'Inclinar o tronco e usar o peso do corpo', 'Subir as mãos demasiado (os ombros entram no movimento)', 'Não estender completamente']
  },
  'leg-press': {
    name: 'Leg Press', muscle: 'Quadríceps', secondary: 'Glúteos, isquiotibiais', group: 'Pernas', rest: 120, type: 'reps',
    video: { id: 'K5n2vg3oZa4', title: 'How to PROPERLY Leg Press (FIX YOUR FORM NOW)', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Pés à largura dos ombros a meio da plataforma. Lombar e glúteos sempre apoiados. Desce controlado até os joelhos ficarem perto de 90° e empurra com o calcanhar e meio do pé, sem bloquear os joelhos.',
    mistakes: ['Levantar a anca/lombar do assento no fundo', 'Bloquear os joelhos em extensão total', 'Joelhos a fechar para dentro', 'Amplitude muito curta com carga excessiva']
  },
  'cadeira-extensora': {
    name: 'Cadeira extensora', muscle: 'Quadríceps', secondary: '—', group: 'Pernas', rest: 60, type: 'reps',
    video: { id: 'swZQC689o9U', title: 'How to Use Leg Extension Machine for Best Results', channel: 'David Duncan', lang: 'EN' },
    how: 'Alinha o joelho com o eixo da máquina e o rolo acima do tornozelo. Segura as pegas e estende as pernas até ao topo, contrai 1 s e desce devagar sem deixar o peso bater.',
    mistakes: ['Joelho desalinhado com o eixo da máquina', 'Usar balanço para subir', 'Deixar o peso cair na descida', 'Levantar a anca do assento']
  },
  'agachamento-haltere': {
    name: 'Agachamento com haltere', muscle: 'Quadríceps', secondary: 'Glúteos, core', group: 'Pernas', rest: 90, type: 'reps',
    video: { id: 'CkFzgR55gho', title: 'How to Perform Dumbbell Goblet Squat', channel: 'Physique Development', lang: 'EN' },
    how: 'Segura um haltere junto ao peito (agachamento goblet). Pés ligeiramente mais afastados que os ombros. Desce a anca entre os calcanhares com o peito erguido e joelhos na direção dos pés; sobe empurrando o chão.',
    mistakes: ['Arredondar as costas', 'Joelhos a fechar para dentro', 'Levantar os calcanhares', 'Descer pouco ou inclinar demasiado o tronco']
  },
  'mesa-flexora': {
    name: 'Mesa flexora', muscle: 'Isquiotibiais', secondary: 'Gémeos', group: 'Pernas', rest: 60, type: 'reps',
    video: { id: 'i6m3Vp9H40Y', title: 'Lying Hamstring Curl Tutorial | Beginner\'s Guide to Gym Machines', channel: 'Tim Bullici', lang: 'EN' },
    how: 'Deitado de barriga para baixo, joelhos logo abaixo do fim do banco e rolo acima dos calcanhares. Flete os joelhos levando os calcanhares em direção aos glúteos, contrai e desce devagar.',
    mistakes: ['Levantar a anca do banco', 'Movimento rápido e sem controlo', 'Amplitude incompleta', 'Rolo posicionado na barriga da perna']
  },
  'gemeos-maquina': {
    name: 'Gémeos na máquina', muscle: 'Gémeos (gastrocnémio)', secondary: 'Sóleo', group: 'Pernas', rest: 60, type: 'reps',
    video: { id: 'SVtg-1loH4c', title: 'How to PROPERLY Standing Calf Raise | Tips & Common Mistakes', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Ponta dos pés na plataforma, calcanhares livres. Desce os calcanhares até sentires alongamento, faz uma pausa curta e sobe o mais alto possível, contraindo 1 s no topo. Joelhos estendidos mas não bloqueados.',
    mistakes: ['Ressaltar no fundo sem pausa', 'Amplitude curta', 'Fletir os joelhos para ajudar', 'Ritmo demasiado rápido']
  },
  'puxada-frontal': {
    name: 'Puxada frontal (Lat Pulldown)', muscle: 'Grande dorsal', secondary: 'Bíceps, romboides', group: 'Costas', rest: 90, type: 'reps',
    video: { id: 'SALxEARiMkw', title: 'How to do Lat Pulldowns (AVOID MISTAKES!)', channel: 'ATHLEAN-X', lang: 'EN' },
    how: 'Pega um pouco mais larga que os ombros, coxas presas no apoio. Peito erguido, puxa a barra até à parte superior do peito levando os cotovelos para baixo e para trás. Regressa controlado até esticar os braços.',
    mistakes: ['Puxar a barra atrás da nuca', 'Inclinar muito o tronco para trás', 'Puxar só com os braços', 'Deixar a barra subir sem controlo']
  },
  'remada-sentada': {
    name: 'Remada sentada', muscle: 'Costas (dorsal e romboides)', secondary: 'Bíceps, deltoide posterior', group: 'Costas', rest: 90, type: 'reps',
    video: { id: 'vwHG9Jfu4sw', title: 'How to do the SEATED CABLE ROW! | 2 Minute Tutorial', channel: 'Max Euceda', lang: 'EN' },
    how: 'Sentado com o tronco direito e joelhos ligeiramente fletidos. Puxa a pega até ao abdómen juntando as omoplatas, cotovelos junto ao corpo. Regressa devagar alongando as costas sem arredondar a lombar.',
    mistakes: ['Balançar o tronco para a frente e para trás', 'Arredondar a lombar', 'Encolher os ombros', 'Não juntar as omoplatas']
  },
  'remada-halteres': {
    name: 'Remada com halteres', muscle: 'Grande dorsal', secondary: 'Romboides, bíceps', group: 'Costas', rest: 75, type: 'reps',
    video: { id: 'dFzUjzfih7k', title: 'How to do the SINGLE ARM DUMBBELL ROW! | 2 Minute Tutorial', channel: 'Max Euceda', lang: 'EN' },
    how: 'Apoia um joelho e uma mão no banco, costas neutras e paralelas ao chão. Puxa o haltere em direção à anca, cotovelo junto ao corpo, e desce devagar até esticar o braço. Faz todas as repetições e troca de lado.',
    mistakes: ['Rodar o tronco para levantar o peso', 'Costas arredondadas', 'Puxar para o peito em vez da anca', 'Encolher o ombro']
  },
  'curl-halteres': {
    name: 'Curl de bíceps com halteres', muscle: 'Bíceps', secondary: 'Braquial, antebraço', group: 'Braços', rest: 60, type: 'reps',
    video: { id: 'XE_pHwbst04', title: 'Bicep Curls – (DUMBBELL FORM & TECHNIQUE)', channel: 'Fit Father Project', lang: 'EN' },
    how: 'De pé, halteres ao lado do corpo com as palmas para a frente. Flete os cotovelos levando os halteres aos ombros, sem mexer os cotovelos. Contrai no topo e desce devagar até à extensão completa.',
    mistakes: ['Balançar o corpo', 'Avançar os cotovelos', 'Descer só até meio', 'Rodar os pulsos em excesso']
  },
  'curl-maquina': {
    name: 'Curl de bíceps na máquina', muscle: 'Bíceps', secondary: 'Braquial', group: 'Braços', rest: 60, type: 'reps',
    video: { id: 'AR-oARBkYxI', title: 'How to PROPERLY DO Machine Bicep Curls (Machine Preacher Curls)', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Ajusta o assento para que a parte de trás dos braços fique totalmente apoiada e os cotovelos alinhados com o eixo. Flete os cotovelos até ao topo, contrai e desce devagar até quase esticar.',
    mistakes: ['Levantar os braços do apoio', 'Assento mal regulado', 'Deixar o peso cair na descida', 'Usar o tronco para ajudar']
  },
  'abdominais': {
    name: 'Abdominais', muscle: 'Reto abdominal', secondary: 'Oblíquos', group: 'Core', rest: 45, type: 'reps',
    video: { id: 'MKmrqcoCZ-M', title: 'How to Do a Stomach Crunch Properly', channel: 'Howcast', lang: 'EN' },
    how: 'Deitado de costas, joelhos fletidos e pés no chão. Mãos junto às têmporas ou cruzadas no peito. Expira e enrola o tronco, tirando as omoplatas do chão, contrai 1 s e desce devagar.',
    mistakes: ['Puxar a cabeça com as mãos', 'Subir com impulso', 'Prender a respiração', 'Levantar a lombar do chão']
  },
  'peso-morto-romeno': {
    name: 'Peso morto romeno com halteres', muscle: 'Isquiotibiais', secondary: 'Glúteos, lombar', group: 'Posterior', rest: 120, type: 'reps',
    video: { id: 'hQgFixeXdZo', title: 'Dumbbell Romanian (RDL) Deadlift | TECHNIQUE for Beginners', channel: 'Mike Dewar | J2FIT', lang: 'EN' },
    how: 'De pé com um haltere em cada mão, joelhos ligeiramente fletidos. Leva a anca para trás mantendo as costas neutras e os halteres junto às pernas, até sentires alongamento atrás das coxas. Sobe contraindo os glúteos.',
    mistakes: ['Arredondar as costas', 'Dobrar demasiado os joelhos (vira agachamento)', 'Afastar os halteres das pernas', 'Hiperestender a lombar no topo']
  },
  'hip-thrust': {
    name: 'Hip Thrust', muscle: 'Glúteos', secondary: 'Isquiotibiais', group: 'Posterior', rest: 90, type: 'reps',
    video: { id: 'LM8XHLYJoYs', title: 'Proper Hip Thrust Form', channel: 'Bret Contreras Glute Guy', lang: 'EN' },
    how: 'Omoplatas apoiadas num banco, carga sobre a anca, pés à largura da anca. Empurra o chão com os calcanhares e sobe a anca até o tronco ficar alinhado com as coxas, queixo recolhido. Contrai os glúteos 1 s e desce controlado.',
    mistakes: ['Hiperestender a lombar no topo', 'Pés demasiado perto ou longe', 'Não completar a extensão da anca', 'Joelhos a fechar para dentro']
  },
  'cadeira-abdutora': {
    name: 'Cadeira abdutora', muscle: 'Glúteo médio', secondary: 'Glúteo mínimo', group: 'Posterior', rest: 60, type: 'reps',
    video: { id: 'OjI5OpV6IWA', title: 'How to PROPERLY Use The Abductor Machine (STOP DOING THIS)', channel: 'Colossus Fitness', lang: 'EN' },
    how: 'Sentado com as costas apoiadas e almofadas no exterior dos joelhos. Abre as pernas de forma controlada até à amplitude máxima confortável, faz uma pausa e regressa devagar sem deixar o peso bater.',
    mistakes: ['Movimento rápido com impulso', 'Deixar as placas baterem', 'Amplitude reduzida', 'Afastar as costas do encosto']
  },
  'bicicleta': {
    name: 'Bicicleta', muscle: 'Cardiovascular', secondary: 'Quadríceps, gémeos', group: 'Cardio', rest: 0, type: 'time',
    video: { id: 'UuOCJlwkeXA', title: 'How To Set Up Your Bike', channel: 'Spinning', lang: 'EN' },
    how: 'Regula o selim à altura da anca (perna quase estendida no ponto mais baixo). Pedala a ritmo moderado, conseguindo falar mas com esforço. Mantém o tronco estável e os ombros relaxados.',
    mistakes: ['Selim demasiado baixo (sobrecarga nos joelhos)', 'Resistência excessiva logo no início', 'Tronco a balançar', 'Ombros tensos']
  },
  'caminhada': {
    name: 'Caminhada', muscle: 'Cardiovascular', secondary: 'Pernas', group: 'Cardio', rest: 0, type: 'time',
    video: { id: 'EZ7OkjYGhdY', title: 'You\'re Using the Treadmill WRONG | Physical Therapist Teaches How To Maximize Your Workout Safely', channel: 'Rehab and Revive', lang: 'EN' },
    how: 'Caminha a ritmo vivo, passada natural, tronco direito e braços a acompanhar o movimento. Na passadeira, evita agarrar-te às pegas; podes usar ligeira inclinação para aumentar a intensidade.',
    mistakes: ['Agarrar as pegas da passadeira', 'Passadas demasiado longas', 'Olhar para os pés', 'Inclinação excessiva logo no início']
  },
  'alongamentos': {
    name: 'Alongamentos e mobilidade', muscle: 'Corpo inteiro', secondary: 'Mobilidade articular', group: 'Mobilidade', rest: 0, type: 'free',
    video: { id: 'COO2S7lPBzA', title: '10 Minute Total Body Stretch! [Daily Flexibility Routine for Beginners]', channel: 'Tone and Tighten', lang: 'EN' },
    how: 'Alonga os principais grupos musculares (peito, costas, ancas, quadríceps, isquiotibiais e gémeos), mantendo cada posição 20–30 s com respiração calma. Inclui movimentos de mobilidade de ombros e ancas.',
    mistakes: ['Fazer ressaltos durante o alongamento', 'Forçar até sentir dor', 'Prender a respiração', 'Alongar com o corpo frio de forma intensa']
  }
};

/* Plano semanal. Índices iguais a Date.getDay(): 0 = domingo … 6 = sábado. */
MF.PLAN = {
  1: { day: 'Segunda-feira', short: 'Seg', title: 'Peito, Ombros e Tríceps', items: [
    { ex: 'supino-maquina', sets: 3, reps: '10–12' },
    { ex: 'supino-inclinado-halteres', sets: 3, reps: '10–12' },
    { ex: 'peck-deck', sets: 2, reps: '12' },
    { ex: 'desenvolvimento-ombros', sets: 2, reps: '10–12' },
    { ex: 'elevacao-lateral', sets: 2, reps: '12–15' },
    { ex: 'triceps-polia', sets: 3, reps: '12' }
  ]},
  2: { day: 'Terça-feira', short: 'Ter', title: 'Pernas e Gémeos', items: [
    { ex: 'leg-press', sets: 3, reps: '10–12' },
    { ex: 'cadeira-extensora', sets: 3, reps: '12' },
    { ex: 'agachamento-haltere', sets: 2, reps: '10' },
    { ex: 'mesa-flexora', sets: 3, reps: '12' },
    { ex: 'gemeos-maquina', sets: 3, reps: '15' }
  ]},
  3: { day: 'Quarta-feira', short: 'Qua', title: 'Costas, Bíceps e Abdómen', items: [
    { ex: 'puxada-frontal', sets: 3, reps: '10–12' },
    { ex: 'remada-sentada', sets: 3, reps: '10–12' },
    { ex: 'remada-halteres', sets: 2, reps: '12' },
    { ex: 'curl-halteres', sets: 3, reps: '12' },
    { ex: 'curl-maquina', sets: 2, reps: '12' },
    { ex: 'abdominais', sets: 2, reps: '15' }
  ]},
  4: { day: 'Quinta-feira', short: 'Qui', title: 'Posterior de Pernas e Glúteos', items: [
    { ex: 'peso-morto-romeno', sets: 3, reps: '10' },
    { ex: 'mesa-flexora', sets: 3, reps: '12' },
    { ex: 'hip-thrust', sets: 3, reps: '10–12' },
    { ex: 'cadeira-abdutora', sets: 2, reps: '15' },
    { ex: 'gemeos-maquina', sets: 3, reps: '15' }
  ]},
  5: { day: 'Sexta-feira', short: 'Sex', title: 'Descanso', rest: true, items: [] },
  6: { day: 'Sábado', short: 'Sáb', title: 'Descanso', rest: true, items: [] },
  0: { day: 'Domingo', short: 'Dom', title: 'Treino opcional', optional: true, items: [
    { ex: 'bicicleta', sets: 1, reps: '10–15 min' },
    { ex: 'caminhada', sets: 1, reps: '10 min' },
    { ex: 'abdominais', sets: 2, reps: 'livre' },
    { ex: 'alongamentos', sets: 1, reps: 'livre' }
  ]}
};

/* Ordem de apresentação: segunda → domingo */
MF.WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/* Sugestões de alimentos — valores aproximados por 100 g (tabelas nutricionais de referência). */
MF.FOODS = [
  { name: 'Peito de frango (grelhado)', kcal: 165, p: 31, c: 0, f: 3.6, tip: 'Proteína magra e versátil' },
  { name: 'Ovos inteiros', kcal: 143, p: 12.6, c: 0.7, f: 9.5, tip: 'Proteína completa e barata' },
  { name: 'Atum ao natural (lata)', kcal: 116, p: 26, c: 0, f: 1, tip: 'Prático para levar' },
  { name: 'Salmão', kcal: 208, p: 20, c: 0, f: 13, tip: 'Ómega-3 e proteína' },
  { name: 'Carne de vaca magra', kcal: 176, p: 26, c: 0, f: 8, tip: 'Ferro e creatina natural' },
  { name: 'Iogurte grego natural', kcal: 97, p: 9, c: 3.9, f: 5, tip: 'Ótimo lanche proteico' },
  { name: 'Queijo fresco magro', kcal: 72, p: 11, c: 3, f: 1.5, tip: 'Caseína: boa antes de dormir' },
  { name: 'Leite meio-gordo', kcal: 46, p: 3.3, c: 4.8, f: 1.6, tip: 'Calorias fáceis de beber' },
  { name: 'Arroz (cozido)', kcal: 130, p: 2.7, c: 28, f: 0.3, tip: 'Hidrato de digestão fácil' },
  { name: 'Massa (cozida)', kcal: 158, p: 5.8, c: 31, f: 0.9, tip: 'Energia para treinar' },
  { name: 'Aveia', kcal: 389, p: 16.9, c: 66, f: 6.9, tip: 'Pequeno-almoço energético' },
  { name: 'Batata-doce (cozida)', kcal: 86, p: 1.6, c: 20, f: 0.1, tip: 'Hidrato com fibra' },
  { name: 'Pão integral', kcal: 247, p: 13, c: 41, f: 3.4, tip: 'Base para sandes proteicas' },
  { name: 'Feijão / grão (cozido)', kcal: 130, p: 8.5, c: 22, f: 0.6, tip: 'Proteína vegetal e fibra' },
  { name: 'Banana', kcal: 89, p: 1.1, c: 23, f: 0.3, tip: 'Ideal antes do treino' },
  { name: 'Manteiga de amendoim', kcal: 588, p: 25, c: 20, f: 50, tip: 'Muitas calorias em pouco volume' },
  { name: 'Frutos secos (amêndoas)', kcal: 579, p: 21, c: 22, f: 50, tip: 'Gorduras saudáveis' },
  { name: 'Azeite', kcal: 884, p: 0, c: 0, f: 100, tip: 'Junta calorias às refeições' }
];

MF.GOALS = ['Ganhar massa muscular', 'Perder gordura', 'Manter a forma', 'Ganhar força'];
MF.LEVELS = ['Iniciante', 'Intermédio', 'Avançado'];
MF.MEAL_TYPES = ['Pequeno-almoço', 'Lanche da manhã', 'Almoço', 'Lanche', 'Pré-treino', 'Pós-treino', 'Jantar', 'Ceia'];
