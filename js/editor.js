/* INSETO CARDS — MODO EDITOR (easter egg) */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let active = 0, chosenKey = '', selectedFieldCard = null;
  const style = document.createElement('style');
  style.textContent = `
    .editor-trigger{display:inline-flex;align-items:center;justify-content:center;margin:10px auto 0;padding:5px 9px;border:1px dashed #62735d;background:transparent;color:#9aab8d;font:10px Cinzel,serif;letter-spacing:2px;opacity:.58;cursor:pointer}
    .editor-trigger:hover{opacity:1;color:#e2f4b4;border-color:#b7d67a}
    .editor-shell{position:fixed;inset:0;z-index:100500;background:rgba(3,8,5,.94);display:none;overflow:auto;padding:22px;color:#e9efdf;font-family:Arial,sans-serif}
    .editor-shell.open{display:block}.editor-wrap{max-width:1100px;margin:auto;border:2px solid #82945d;background:#101a12;padding:20px;box-shadow:0 20px 90px #000}
    .editor-head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #536344;padding-bottom:14px}
    .editor-head h2{font:900 24px Cinzel,serif;letter-spacing:2px;margin:0;color:#d8f49a}.editor-sub{color:#a5b398;font-size:12px;margin-top:5px}
    .editor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
    .editor-tool{border:1px solid #526149;background:#172319;padding:13px;min-width:0}.editor-tool h3{font:700 12px Cinzel,serif;letter-spacing:1px;color:#d5e6b7;margin:0 0 10px}
    .editor-row{display:flex;gap:7px;flex-wrap:wrap;align-items:center}.editor-shell button,.editor-shell select,.editor-shell input{font:12px Arial,sans-serif;padding:9px;background:#253328;color:#f0f4e9;border:1px solid #6d805d;border-radius:0}
    .editor-shell button{cursor:pointer;font-weight:700}.editor-shell button:hover{background:#3b5037}.editor-shell button.primary{background:#a8c66a;color:#10170d;border-color:#d3ec9a}
    .editor-shell input{width:78px}.editor-shell select{min-width:0;max-width:100%}.editor-status{padding:10px;margin-top:12px;background:#0b120d;border-left:3px solid #b5d779;color:#c8d8b7;font-size:12px;min-height:16px}
    .editor-danger{border-color:#a66c5b!important;color:#ffc3a8!important}.editor-wide{grid-column:1/-1}
    @media(max-width:650px){.editor-grid{grid-template-columns:1fr}.editor-wrap{padding:12px}.editor-head h2{font-size:18px}}
  `;
  document.head.appendChild(style);
  const trigger = document.createElement('button');
  trigger.className='editor-trigger'; trigger.type='button'; trigger.title='Segredo dos desenvolvedores'; trigger.textContent='✦';
  $('#mpRulesBtn')?.insertAdjacentElement('afterend', trigger);
  const shell=document.createElement('div'); shell.className='editor-shell'; shell.id='editorShell';
  shell.innerHTML=`
    <div class="editor-wrap">
      <header class="editor-head"><div><h2>INSETO LAB // EDITOR</h2><div class="editor-sub">Modo sandbox · alterações locais · sem BOT ou vitória automática</div></div><button id="edClose" class="editor-danger">FECHAR ×</button></header>
      <div class="editor-grid">
        <section class="editor-tool"><h3>01 — CONTROLE DOS LADOS</h3><div class="editor-row"><button id="edSide" class="primary">JOGAR COMO LADO A</button><button id="edEnd">PASSAR TURNO</button></div><p class="editor-sub">Troca a perspectiva do tabuleiro: o lado ativo fica embaixo e pode usar os controles normais.</p></section>
        <section class="editor-tool"><h3>02 — LABORATÓRIO DE CARTAS</h3><div class="editor-row"><select id="edCard"></select><button id="edAddHand">ADICIONAR À MÃO</button></div><div class="editor-row" style="margin-top:7px"><button id="edFront">INVOCAR NO FRONTE</button><button id="edBank">INVOCAR NO BANCO</button></div></section>
        <section class="editor-tool"><h3>03 — RECURSOS</h3><div class="editor-row"><label>Folhas <input id="edLeaves" type="number" min="0" max="99" value="20"></label><button id="edSetLeaves">DEFINIR FOLHAS</button><button id="edMaxLeaves">MÁXIMO (15)</button></div></section>
        <section class="editor-tool"><h3>04 — MÃO & BARALHO</h3><div class="editor-row"><button id="edDraw">COMPRAR 1 GRÁTIS</button><button id="edFill">COMPLETAR MÃO</button><button id="edDeck">REABASTECER BARALHO</button></div></section>
        <section class="editor-tool"><h3>05 — ECONOMIA DE AÇÕES</h3><div class="editor-row"><button id="edActions">RESTAURAR MOV. + AÇÃO</button><button id="edSpend">ZERAR AÇÕES</button></div></section>
        <section class="editor-tool"><h3>06 — TESTE DE ATRIBUTOS</h3><div class="editor-row"><label>ATK <input id="edAtk" type="number" min="0" max="99" value="3"></label><label>HP <input id="edHp" type="number" min="1" max="99" value="5"></label><button id="edStats">APLICAR AO SELECIONADO</button></div></section>
        <section class="editor-tool"><h3>07 — CURA / DANO</h3><div class="editor-row"><label>Valor <input id="edDamage" type="number" min="1" max="99" value="1"></label><button id="edHeal">CURAR SELECIONADO</button><button id="edHurt">CAUSAR DANO</button></div></section>
        <section class="editor-tool"><h3>08 — ESTADOS DE EFEITO</h3><div class="editor-row"><button id="edClean">LIMPAR STATUS</button><button id="edPoison">APLICAR VENENO</button><button id="edRoot">PRENDER</button></div></section>
        <section class="editor-tool"><h3>09 — CEMITÉRIO</h3><div class="editor-row"><button id="edRevive">REVIVER ÚLTIMA CARTA</button><button id="edBanish">ESVAZIAR CEMITÉRIO</button></div></section>
        <section class="editor-tool"><h3>10 — CENÁRIOS DE TESTE</h3><div class="editor-row"><button id="edReset">REINICIAR SANDBOX</button><button id="edClear">LIMPAR CAMPO ATIVO</button><button id="edWin" class="editor-danger">DESATIVAR FIM DE JOGO</button></div></section>
      </div>
      <div class="editor-status" id="edStatus">Editor pronto. Escolha uma carta e experimente as ferramentas.</div>
    </div>`;
  document.body.appendChild(shell);
  const say=t=>{ $('#edStatus').textContent=t; };
  const activePlayer=()=>state.players[0];
  const fieldCard=()=>{const p=activePlayer();return p.front||p.bank.find(Boolean)||null;};
  const allCards=()=>Object.keys(CARDS).filter(k=>CARDS[k] && CARDS[k].type!=='effect').concat(Object.keys(CARDS).filter(k=>CARDS[k]?.type==='effect'));
  function refreshSelect(){
    $('#edCard').innerHTML=Object.keys(CARDS).map(k=>'<option value="'+esc(k)+'">'+esc(CARDS[k].name)+' · '+(CARDS[k].type==='effect'?'EFEITO':'INSETO')+'</option>').join('');
    chosenKey=$('#edCard').value;
  }
  function sync(){render();$('#edSide').textContent='JOGAR COMO '+(active===0?'LADO A':'LADO B')+' · '+activePlayer().name;}
  function updateOwner(pi){const p=state.players[pi];for(const c of [...p.hand,p.front,...p.bank].filter(Boolean))c.owner=pi;}
  function open(){
    if(!state.started || !state.players?.[0] || !state.players?.[1]){
      state.started=true;state.initialized=true;state.over=false;state.round=1;state.turn=0;state.grave=[];
      state.players=[P('LADO A',false),P('LADO B',false)];
      state.deck=[...DECK_KEYS].sort(()=>Math.random()-.5);
      drawOpeningHand(0);drawOpeningHand(1);
      state.log=[];log('INSETO LAB: sandbox iniciado.');startTurn(0);
    } else {state.over=false;state.players.forEach(p=>p.bot=false);state.turn=0;}
    active=0;activePlayer().name='LADO A';state.players[1].name='LADO B';$('#name').value='LADO A';$('#enemyName').textContent='LADO B';$('#startMenu')?.classList.add('is-hidden');
    refreshSelect();shell.classList.add('open');sync();say('Sandbox ativo: ambos os lados são humanos. Selecione um lado no controle 01.');
  }
  function swapSides(){
    state.players.reverse();active=1-active;
    state.players.forEach((p,i)=>{p.bot=false;updateOwner(i);});
    state.turn=0;state.over=false;state.targetMode=null;state.selected=null;state.selectedField=null;
    startTurn(0);sync();say('Perspectiva alterada. '+activePlayer().name+' agora está na parte inferior.');
  }
  function makeChosen(){return card(chosenKey,0);}
  function addHand(){const p=activePlayer();if(p.hand.length>=6){say('Mão cheia (6). Remova uma carta antes.');return;}p.hand.push(makeChosen());render();say(CARDS[chosenKey].name+' adicionada à mão.');}
  function summon(zone){const p=activePlayer(),c=makeChosen();if(zone==='front'){if(p.front){say('O Fronte já está ocupado.');return;}p.front=c;}else{const slot=p.bank.findIndex(x=>!x);if(slot<0){say('Banco cheio.');return;}p.bank[slot]=c;}render();say(CARDS[chosenKey].name+' invocada diretamente no '+(zone==='front'?'Fronte':'Banco')+'.');}
  function chosenTarget(){return fieldCard();}
  trigger.addEventListener('click',open);
  $('#edClose').addEventListener('click',()=>{shell.classList.remove('open');say('Editor fechado. A sandbox continua em memória.');});
  $('#edSide').addEventListener('click',swapSides);
  $('#edEnd').addEventListener('click',()=>{state.round++;swapSides();});
  $('#edCard').addEventListener('change',e=>chosenKey=e.target.value);
  $('#edAddHand').addEventListener('click',addHand);
  $('#edFront').addEventListener('click',()=>summon('front'));
  $('#edBank').addEventListener('click',()=>summon('bank'));
  $('#edSetLeaves').addEventListener('click',()=>{activePlayer().leaves=Math.max(0,Math.min(99,Number($('#edLeaves').value)||0));sync();say('Folhas do lado ativo atualizadas.');});
  $('#edMaxLeaves').addEventListener('click',()=>{activePlayer().leaves=15;$('#edLeaves').value=15;sync();say('Recursos definidos para 15 folhas.');});
  $('#edDraw').addEventListener('click',()=>{if(activePlayer().hand.length>=6){say('Mão cheia.');return;}const c=drawRaw(0);sync();say(c?'Comprou '+CARDS[c.key].name+' sem custo.':'Baralho vazio.');});
  $('#edFill').addEventListener('click',()=>{while(activePlayer().hand.length<6&&state.deck.length)drawRaw(0);sync();say('Mão preenchida até o limite ou até acabar o baralho.');});
  $('#edDeck').addEventListener('click',()=>{state.deck=[...DECK_KEYS].filter(k=>CARDS[k]);sync();say('Baralho reconstruído com uma cópia de cada carta.');});
  $('#edActions').addEventListener('click',()=>{activePlayer().moves=1;activePlayer().std=1;sync();say('Movimento e ação padrão restaurados.');});
  $('#edSpend').addEventListener('click',()=>{activePlayer().moves=0;activePlayer().std=0;sync();say('Ações zeradas para testar bloqueios e fim de turno.');});
  $('#edStats').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Coloque um inseto no campo primeiro.');return;}c.atk=Math.max(0,Number($('#edAtk').value)||0);c.baseAtk=c.atk;c.hp=Math.max(1,Number($('#edHp').value)||1);c.maxHp=c.hp;c.baseHp=c.hp;sync();say('Atributos do inseto selecionado atualizados.');});
  $('#edHeal').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Nenhum inseto no campo ativo.');return;}c.hp=Math.min(c.maxHp,c.hp+(Number($('#edDamage').value)||1));sync();say('Inseto curado.');});
  $('#edHurt').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Nenhum inseto no campo ativo.');return;}c.hp-=(Number($('#edDamage').value)||1);if(c.hp<=0){const p=activePlayer();if(p.front===c)p.front=null;else{const i=p.bank.indexOf(c);if(i>=0)p.bank[i]=null;}state.grave.push(c);}sync();say('Dano aplicado ao inseto do Fronte ou primeiro Banco ocupado.');});
  $('#edClean').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Nenhum inseto no campo ativo.');return;}Object.assign(c,{poison:0,poisonTurns:0,root:0,skipAttack:0,reload:0,lupa:0,teia:0,debuffAtk:0,debuffNext:false});c.effectMarks=[];sync();say('Efeitos negativos e impedimentos removidos.');});
  $('#edPoison').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Nenhum inseto no campo ativo.');return;}c.poison=1;c.poisonTurns=3;sync();say('Veneno aplicado por 3 turnos.');});
  $('#edRoot').addEventListener('click',()=>{const c=chosenTarget();if(!c){say('Nenhum inseto no campo ativo.');return;}c.root=2;sync();say('Inseto preso por 2 turnos.');});
  $('#edRevive').addEventListener('click',()=>{const c=state.grave.pop();if(!c){say('Cemitério vazio.');return;}c.owner=0;const p=activePlayer();if(!p.front)p.front=c;else{const i=p.bank.findIndex(x=>!x);if(i>=0)p.bank[i]=c;else p.hand.push(c);}sync();say(CARDS[c.key].name+' voltou do cemitério.');});
  $('#edBanish').addEventListener('click',()=>{state.grave=[];sync();say('Cemitério esvaziado.');});
  $('#edReset').addEventListener('click',()=>{state.started=false;state.players=[null,null];state.deck=[];state.grave=[];state.over=false;shell.classList.remove('open');open();});
  $('#edClear').addEventListener('click',()=>{const p=activePlayer();[p.front,...p.bank].filter(Boolean).forEach(c=>state.grave.push(c));p.front=null;p.bank=[null,null,null];sync();say('Campo do lado ativo limpo; cartas enviadas ao cemitério.');});
  $('#edWin').addEventListener('click',()=>{state.over=false;state.started=true;state.initialized=true;sync();say('Condição de encerramento desativada para testes.');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shell.classList.contains('open'))shell.classList.remove('open');});
  window.InsetoEditor={open,swapSides};
})();
