const INGREDIENTS = [
  {id:'rice', icon:'🍚'},
  {id:'potato', icon:'🥔'},
  {id:'spice', icon:'🌶️'},
  {id:'paneer', icon:'🧀'},
  {id:'tomato', icon:'🍅'},
  {id:'onion', icon:'🧅'}
];

const ROUND_TIME = 60;

/* Order generation */
function generateOrder(){
  const pool = INGREDIENTS.map(i=>i.id);
  const len = 3 + Math.floor(Math.random()*3);
  const order = [];
  while(order.length < len){
    const pick = pool[Math.floor(Math.random()*pool.length)];
    if(order[order.length-1] !== pick) order.push(pick);
  }
  return order;
}

function randomCoins(){
  return [5,8,10,12][Math.floor(Math.random()*4)];
}

const app = {
  score:0,
  time:ROUND_TIME,
  customers:[],
  pan:[],
  plated:null,
  served:null,

  init(){
    this.left=document.getElementById('customersLeft');
    this.right=document.getElementById('customersRight');
    this.inv=document.getElementById('inventory');
    this.panEl=document.getElementById('pan');
    this.plateEl=document.getElementById('plate');
    this.stove=document.getElementById('stove');
    this.clock=document.getElementById('clock');
    this.scoreEl=document.getElementById('score');

    this.packBtn=document.getElementById('packBtn');
    this.serveBtn=document.getElementById('serveBtn');
    this.collectBtn=document.getElementById('collectBtn');

    this.packBtn.onclick=()=>this.pack();
    this.serveBtn.onclick=()=>this.serve();
    this.collectBtn.onclick=()=>this.collect();

    this.panEl.addEventListener('dragover',e=>e.preventDefault());
    this.panEl.addEventListener('drop',e=>this.drop(e));

    this.renderInventory();
    this.spawnCustomer();

    setInterval(()=>this.spawnCustomer(),5000);
    setInterval(()=>this.tick(),1000);
  },

  renderInventory(){
    INGREDIENTS.forEach(i=>{
      const el=document.createElement('div');
      el.className='ing';
      el.draggable=true;
      el.dataset.id=i.id;
      el.innerHTML=`<div class="icon">${i.icon}</div>`;
      el.ondragstart=e=>e.dataTransfer.setData('text',i.id);
      this.inv.appendChild(el);
    });
  },

  spawnCustomer(){
    if(this.customers.length>=4) return;
    this.customers.push({
      order:generateOrder(),
      time:14+Math.floor(Math.random()*5),
      coins:randomCoins(),
      mood:'happy',
      speech:'Waiting patiently'
    });
    this.renderCustomers();
  },

  getMood(t){
    if(t>13) return 'happy';
    if(t>8) return 'neutral';
    if(t>3) return 'sad';
    return 'angry';
  },

  getSpeech(m){
    return {
      happy:'Looks tasty!',
      neutral:'Still waiting…',
      sad:'Please hurry',
      angry:'This is unacceptable!'
    }[m];
  },

  renderCustomers(){
    this.left.innerHTML='';
    this.right.innerHTML='';
    this.customers.forEach((c,i)=>{
      const mood=this.getMood(c.time);
      if(mood!==c.mood){
        c.mood=mood;
        c.speech=this.getSpeech(mood);
      }

      const el=document.createElement('div');
      el.className='customer'+(c.mood==='angry'?' angry':'');
      el.innerHTML=`
        <div class="speech">${c.speech}</div>
        <div class="avatar ${c.mood}">
          <div class="eye left"></div>
          <div class="eye right"></div>
          <div class="mouth"></div>
        </div>
        <div class="order-icons">${c.order.map(id=>INGREDIENTS.find(i=>i.id===id).icon).join(' ')}</div>
        <div class="timer">${c.time}s</div>
        <div>💰 ${c.coins}</div>
      `;
      (i%2===0?this.left:this.right).appendChild(el);
    });
  },

  drop(e){
    const id=e.dataTransfer.getData('text');
    this.pan.push(id);
    this.panEl.textContent=this.pan.map(p=>INGREDIENTS.find(i=>i.id===p).icon).join(' ');
    this.stove.classList.add('active');
  },

  pack(){
    if(this.pan.length===0) return;
    this.plated=[...this.pan];
    this.plateEl.textContent=this.plated.map(p=>INGREDIENTS.find(i=>i.id===p).icon).join(' ');
    this.pan=[];
    this.panEl.textContent='Drop ingredients';
    this.serveBtn.disabled=false;
  },

  serve(){
    const idx=this.customers.findIndex(c=>JSON.stringify(c.order)===JSON.stringify(this.plated));
    if(idx===-1){
      this.plateEl.textContent='Wrong dish ❌';
      this.plated=null;
      this.stove.classList.remove('active');
      return;
    }
    this.served=this.customers.splice(idx,1)[0];
    this.renderCustomers();
    this.collectBtn.disabled=false;
    this.serveBtn.disabled=true;
  },

  collect(){
    this.score+=this.served.coins;
    this.scoreEl.textContent=this.score;
    this.plateEl.textContent='Plate empty';
    this.plated=null;
    this.served=null;
    this.collectBtn.disabled=true;
    this.stove.classList.remove('active');
  },

  tick(){
    this.time--;
    this.clock.textContent=this.time;
    this.customers.forEach(c=>c.time--);
    this.customers=this.customers.filter(c=>c.time>0);
    this.renderCustomers();

    if(this.time<=0){
      alert(`Round Over! Score: ${this.score}`);
      location.reload();
    }
  }
};

window.onload=()=>app.init();
