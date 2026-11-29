"use client";

import { useEffect, useState } from "react";

const CART_KEY = "praymart-cart-v1";
const CART_EVENT = "praymart-cart-updated";

type Product = { id:string; name:string; slug:string; price:number; unit:string; stock:number; image_path:string|null };

export default function ProductDetailActions({product}:{product:Product}) {
  const [quantity,setQuantity]=useState(0);
  useEffect(()=>{
    try {
      const cart=JSON.parse(localStorage.getItem(CART_KEY)||"{}");
      setQuantity(Number(cart[product.id]?.quantity)||0);
    } catch {}
  },[product.id]);

  function add() {
    if(product.stock<1) return;
    try {
      const cart=JSON.parse(localStorage.getItem(CART_KEY)||"{}");
      const old=Number(cart[product.id]?.quantity)||0;
      if(old>=product.stock) return;
      cart[product.id]={product:{...product,description:null,category_id:null},quantity:old+1};
      localStorage.setItem(CART_KEY,JSON.stringify(cart));
      setQuantity(old+1);
      window.dispatchEvent(new Event(CART_EVENT));
    } catch {}
  }

  return <div className="mt-7 flex flex-wrap items-center gap-3">
    <button type="button" onClick={add} disabled={product.stock<1||quantity>=product.stock} className="inline-flex items-center justify-center rounded-full bg-[#16803d] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#126b32] disabled:cursor-not-allowed disabled:opacity-50">{product.stock<1?"Out of stock":quantity>0?`Add one more · ${quantity} in cart`:"Add to cart +"}</button>
    {quantity>0&&<span className="rounded-full bg-[#e5faf6] px-3 py-2 text-xs font-bold text-[#168d87]">{quantity} in your cart</span>}
  </div>;
}
