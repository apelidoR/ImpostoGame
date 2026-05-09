// variaveis das musicas
const musicFundo = new Audio('musicadefundo.mp3');
const somClick = new Audio('click.mp3');
const somTrasicao = new Audio('transicao.mp3');

musicFundo.loop = true;
musicFundo.volume = 0.3;

// configurando para não ter atraso nos sons 
function tocar(som){
  som.currentTime = 0;
  // isso aqui é pq as vezes os navegadores bloqueam a musica
  som.play().catch(e => console.log("Áudio bloqueado pelo navegador até o primeiro clique."));
}

// variaveis de controle
let jogadorAtualIn = 0
let impostor = null;
let temaEscolhido = null;
let palavraEscolhida = null;


// Carrega jogadores salvos
let jogadores = JSON.parse(localStorage.getItem("jogadores")) || [];

function salvar() {
  localStorage.setItem("jogadores", JSON.stringify(jogadores));
}

function gerarId() {
  return Date.now(); // simples e funciona bem por enquanto
}

function renderizar() {
  const lista = document.getElementById("listaJogadores");
  lista.innerHTML = "";

  jogadores.forEach((jogador) => {
    const li = document.createElement("li");

    li.textContent = jogador.nome + " ";

    // Botão de remover
    const botao = document.createElement("button");
    botao.textContent = "❌";

    botao.onclick = () => removerJogador(jogador.id);

    li.appendChild(botao);
    lista.appendChild(li);
  });
}

function adicionarJogador() {
 
  tocar(somClick);
  const input = document.getElementById("nomeJogador");
  const nome = input.value.trim();

  if (nome === "") {
    alert("Digite um nome!");
    return;
  }

  const novoJogador = {
    id: gerarId(),
    nome: nome
  };

  jogadores.push(novoJogador);
  salvar();
  renderizar();

  input.value = "";
}

function removerJogador(id) {
  tocar(somClick);
  jogadores = jogadores.filter(j => j.id !== id);
  salvar();
  renderizar();
}


// Para quando nos for inciar o jogadores, vamos sotear quem vai ser o impostor 
function iniciarJogo(){
    tocar(somTrasicao);
    musicFundo.play();

    //adcionando algumas regrinhas para que os jogadores não comece o jogo na hora errada.
    if ( jogadores.length < 3){
      alert("Egua... tu tem poucos amigos né? só pode começa com três jogadores");
      return
    }
    if(temasAtivos.length < 1){
      alert("sem temas brou....");
      return
    }

    //sorteio do impostor
    const indiceImpostor = Math.floor(Math.random() * jogadores.length);
    impostor = jogadores[indiceImpostor];

    //sorteio do tema e da palavra secreta 
    const listaFiltrada = listaPalavras.filter(item => temasAtivos.includes(item.tema));

    const idTema = Math.floor(Math.random() * listaFiltrada.length);
    temaEscolhido = listaFiltrada[idTema];

    const idPalavra = Math.floor(Math.random() * temaEscolhido.palavras.length);
    palavraEscolhida = temaEscolhido.palavras[idPalavra];

    // trocando qual tela vai aparecer(telaLobby --> telaJogo)
    document.getElementById("telaLobby").style.display = "none";
    document.getElementById("telaJogo").style.display = "block";

    jogadorAtualIn = 0;
    prepararVez()
}

function prepararVez(){
  // vejo de quem é a vez, mostro na tela e ploto o botão de revlar
  const jogadorVez =jogadores[jogadorAtualIn];
  document.getElementById("turnoJogador").textContent = "A vez de: " + jogadorVez.nome;
  document.getElementById("btnVer").style.display = "inline-block";
  document.getElementById("revelacaoPalavra").style.display ="none";
}

function revelarPalavra(){
  tocar(somClick);
  const jogadorVez =jogadores[jogadorAtualIn];
  document.getElementById("btnVer").style.display = "none";
  document.getElementById("revelacaoPalavra").style.display ="block";

  // revelando temaEscolhido(todos podem ver)
  document.getElementById("textoTema").textContent = "Tema: " + temaEscolhido.tema;

  // revelando palavraEscolhida, menos para impostor 
  if(jogadorVez.id === impostor.id){
    document.getElementById("textoPalavra").textContent = "Você é o impostor 😈";
    document.getElementById("textoPalavra").style.color = "red";
  } else{
    document.getElementById("textoPalavra").textContent = "Palavra secreta: " + palavraEscolhida;
    document.getElementById("textoPalavra").style.color = "green";
  }

}

function proximoJogador(){
  tocar(somClick);
  jogadorAtualIn++;

  if(jogadorAtualIn < jogadores.length){
    prepararVez();
  } else{
    document.getElementById("telaJogo").innerHTML = `
      <h2>Todos viram suas palavras!</h2>
      <h1>Comecem as perguntas!</h1>
      <button onclick="location.reload()">Nova Partida</button>
    `;
  }

}

// função que controla qual palavra vai ser sotearda
let temasAtivos = listaPalavras.map(t => t.tema);

// quase a mesma logica de rederizar lista de jogdores 
function renderizarTemas(){
  const caixaTemas = document.getElementById("areaTemas");
  caixaTemas.innerHTML = "";

  listaPalavras.forEach((item) =>{
    const botao = document.createElement("button");
    botao.textContent = item.tema;
    botao.classList.add("tag-tema");
    
    // aquela logica basica, 
    botao.onclick = () => {
      tocar(somClick);

      if (temasAtivos.includes(item.tema)){
        temasAtivos = temasAtivos.filter(t => t !== item.tema);
        botao.classList.add("desativado");
      }else {
        temasAtivos.push(item.tema);
        botao.classList.remove("desativado");

      }
    };

    caixaTemas.appendChild(botao);
  });
}


// Quando site carrega, ja carrega lista tbm
renderizar();
renderizarTemas();