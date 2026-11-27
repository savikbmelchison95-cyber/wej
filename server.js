import express from "express";
import crypto from "node:crypto";

const {
  PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_WEBHOOK_ID,
  SHOPIFY_STORE, SHOPIFY_TOKEN, SHOPIFY_WEBHOOK_SECRET,
  PUBLIC_URL,
} = process.env;
// En production : PAYPAL_API=https://api-m.paypal.com
const PP = process.env.PAYPAL_API || "https://api-m.sandbox.paypal.com";
const SHOP_API = `https://${SHOPIFY_STORE}/admin/api/2025-01/graphql.json`;
// PayPal n'accepte pas le FCFA (XOF) : on convertit vers cette devise.
const PAYPAL_CURRENCY = process.env.PAYPAL_CURRENCY || "EUR";
// Nombre de FCFA pour 1 unité de PAYPAL_CURRENCY (1 EUR = 655,957 FCFA, parité fixe)
const XOF_PER_UNIT = Number(process.env.XOF_PER_UNIT || 655.957);

const seen = new Map(); // id -> horodatage, vidé régulièrement
const remember = (k) => { seen.set(k, Date.now()); };
setInterval(() => {
  for (const [k, t] of seen) if (Date.now() - t > 24 * 3600 * 1000) seen.delete(k);
}, 3600 * 1000).unref();
