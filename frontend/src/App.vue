<template>
<div>
<header class="header">
  <div class="brand">🛍️ My Shop</div>
  <nav>
    <button @click="page='shop'">Website</button>
    <button @click="page='admin'">Admin panel</button>
    <button class="cartBtn" @click="cartOpen=true">🛒 Savat ({{cartCount}})</button>
  </nav>
</header>

<main v-if="page==='shop'" class="container">
  <section class="hero">
    <h1>1000 ta mahsulot</h1>
    <p>Mahsulotni tanlang, savatga qo‘shing va xarid qiling.</p>
    <input v-model="search" placeholder="Mahsulot qidirish...">
  </section>
  <section class="grid">
    <article v-for="p in filtered" :key="p.id" class="card">
      <img :src="p.image" :alt="p.name">
      <div class="body">
        <small>{{p.category}}</small>
        <h3>{{p.name}}</h3>
        <strong>{{money(p.price)}}</strong>
        <button class="add" @click="add(p)">Savatga qo‘shish</button>
      </div>
    </article>
  </section>
</main>

<main v-else class="container">
  <section class="adminLogin">
    <h2>🔐 Admin panel</h2>
    <input v-model="login" placeholder="Login">
    <input v-model="password" type="password" placeholder="Parol">
    <button class="add" @click="adminLogin">Kirish</button>
    <p v-if="error" class="error">{{error}}</p>
  </section>
  <section v-if="isAdmin" class="adminOrders">
    <h2>📦 Buyurtmalar</h2>
    <p>Buyurtmalar Telegram bot orqali admin akkauntiga ham yuboriladi.</p>
  </section>
</main>

<div v-if="cartOpen" class="overlay" @click.self="cartOpen=false">
 <div class="cart">
  <button class="close" @click="cartOpen=false">✕</button>
  <h2>🛒 Savat</h2>
  <p v-if="!cart.length">Savat bo‘sh.</p>
  <div v-for="i in cart" :key="i.id" class="cartItem">
    <img :src="i.image"><div><b>{{i.name}}</b><div>{{money(i.price)}}</div>
    <div class="qty"><button @click="qty(i.id,-1)">−</button><span>{{i.quantity}}</span><button @click="qty(i.id,1)">+</button>
    <button @click="remove(i.id)">O‘chirish</button></div></div>
  </div>
  <h3>Jami: {{money(total)}}</h3>
  <button class="checkout" @click="checkout">Xaridga o‘tish</button>
 </div>
</div>

<div v-if="confirmOpen" class="overlay">
 <div class="confirm">
  <h2>🛍️ Xaridni tasdiqlash</h2>
  <p><b>{{cartCount}} ta mahsulot</b> tanladingiz.</p>
  <p>Haqiqatan ham xarid qilasizmi?</p>
  <div class="actions"><button @click="confirmOpen=false">Yo‘q</button><button class="checkout" @click="sendOrder">Ha, xarid qilaman</button></div>
 </div>
</div>
</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { products } from './data.js'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const page=ref('shop'), search=ref(''), cart=ref([]), cartOpen=ref(false), confirmOpen=ref(false)
const login=ref(''), password=ref(''), error=ref(''), isAdmin=ref(false)

const filtered=computed(()=>products.filter(p => (p.name+' '+p.category).toLowerCase().includes(search.value.toLowerCase())))
const cartCount=computed(()=>cart.value.reduce((s,x)=>s+x.quantity,0))
const total=computed(()=>cart.value.reduce((s,x)=>s+x.price*x.quantity,0))
const money=n=>new Intl.NumberFormat('uz-UZ').format(n)+" so‘m"

function add(p){ const x=cart.value.find(x=>x.id===p.id); x?x.quantity++:cart.value.push({...p,quantity:1}) }
function qty(id,d){const x=cart.value.find(x=>x.id===id); if(x){x.quantity+=d;if(x.quantity<=0)remove(id)}}
function remove(id){cart.value=cart.value.filter(x=>x.id!==id)}
function checkout(){if(!cart.value.length)return alert('Savat bo‘sh.');confirmOpen.value=true}

async function sendOrder(){
  const buyerLogin=localStorage.getItem('userLogin')||prompt('Loginingizni kiriting:')||'Noma’lum'
  try{
    const r=await fetch(API+'/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({buyerLogin,items:cart.value,total:total.value})})
    const data=await r.json()
    if(!r.ok) throw new Error(data.message||'Xatolik')
    alert('Buyurtma adminga yuborildi. Buyurtma #'+data.orderId)
    cart.value=[];confirmOpen.value=false;cartOpen.value=false
  }catch(e){alert('Buyurtma yuborilmadi: '+e.message)}
}
function adminLogin(){
  if(login.value==='admin'&&password.value==='admin123'){isAdmin.value=true;error.value=''}
  else{isAdmin.value=false;error.value='Siz admin emassiz. Iltimos, chiqib keting.'}
}
</script>
