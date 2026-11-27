  if (evt.event_type !== "PAYMENT.CAPTURE.COMPLETED" || seen.has(evt.id)) return;
  remember(evt.id);

  try {
    const orderId = evt.resource?.custom_id;
    if (!orderId) return console.error("Paiement sans custom_id", evt.id);
    const order = await getOrder(orderId);
    if (!order) return console.error("Commande introuvable", orderId);
    if (order.displayFinancialStatus === "PAID") return console.log("Déjà payée :", order.name);

    // Contrôle du montant : le total payé doit correspondre à la commande
    const expected = toPayPalAmount(order.totalPriceSet.shopMoney.amount, order.totalPriceSet.shopMoney.currencyCode);
    const paid = evt.resource.amount;
    if (paid.currency_code !== expected.currency || Math.abs(Number(paid.value) - Number(expected.value)) > 0.05) {
      await setNote(orderId, `ATTENTION : montant PayPal ${paid.value} ${paid.currency_code} différent de l'attendu ${expected.value} ${expected.currency}. À vérifier à la main.`);
      return console.error("Montant différent", order.name, paid, expected);
    }
    const result = await markPaid(orderId);
    console.log("Commande marquée payée :", order.name, JSON.stringify(result.data?.orderMarkAsPaid?.userErrors || []));
  } catch (e) {
    seen.delete(evt.id);
    console.error("Traitement paiement :", e.message);
  }