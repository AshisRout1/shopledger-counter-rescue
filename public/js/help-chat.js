(function () {
  var toggle = document.getElementById('help-chat-toggle');
  var panel = document.getElementById('help-chat');
  var closeButton = document.getElementById('help-chat-close');
  var form = document.getElementById('help-chat-form');
  var input = document.getElementById('help-chat-input');
  var messages = document.getElementById('help-chat-messages');

  if (!toggle || !panel || !form || !input || !messages) return;

  var answers = [
    {
      match: /rescue|alternative|substitute|swap|out of stock|stock.?out/,
      text: 'In New Order, find an out-of-stock item and choose “Find a same-slab swap”. Counter Rescue lists alternatives with the same GST rate and enough sellable stock, preferring the same category and a closer price. Choose one, then review the updated bill with the customer before placing the order.'
    },
    {
      match: /coupon|promo|discount|save10|flat50|welcome|wholesale15/,
      text: 'Enter a promo code in the New Order bill, or tap a promo chip. Current examples: SAVE10 gives 10% off from ₹500, capped at ₹150; FLAT50 gives ₹50 off from ₹300; WELCOME gives 5% off up to ₹100; WHOLESALE15 gives 15% off from ₹2,000, capped at ₹400. The checkout preview shows whether the code is valid.'
    },
    {
      match: /gst|tax|slab|total|price|amount/,
      text: 'The bill preview shows gross subtotal, coupon discount, GST, and net payable. Checkout applies the coupon discount across the lines, then calculates GST using each item’s GST slab. Check the preview before placing the order; the invoice is available from Order History.'
    },
    {
      match: /invoice|print|receipt/,
      text: 'Open Order History and use the Invoice action for an order. The printable GST invoice shows its HSN, GST slab, tax figures, coupon, and total. Use Print Invoice on that page to print or save it.'
    },
    {
      match: /khata|credit|settle|payment received|balance due/,
      text: 'For a credit sale, choose a registered customer and select Khata as the payment mode before placing the order. Open Customer Khata to review balances or record a payment settlement with its amount, channel, and note.'
    },
    {
      match: /inventory|audit|reserved|physical stock|reconciliation/,
      text: 'Open Inventory & GST Audit to review physical stock, reserved stock, sellable quantity, GST slabs, and the invoice-versus-ledger reconciliation. The top alert also opens that audit view.'
    },
    {
      match: /order|checkout|bill|cart|place/,
      text: 'In New Order, set quantities in the catalog, choose a customer or enter a walk-in name, select payment and fulfillment status, and optionally enter a promo code. Review subtotal, discount, GST, and total, then choose “Place Order & Commit Stock”.'
    }
  ];

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) input.focus();
    else toggle.focus();
  }

  function addMessage(text, kind) {
    var bubble = document.createElement('p');
    bubble.className = 'help-chat-bubble ' + kind;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  function answerQuestion(question) {
    var normalized = question.toLowerCase();
    for (var i = 0; i < answers.length; i++) {
      if (answers[i].match.test(normalized)) return answers[i].text;
    }
    return 'I can help with placing an order, coupons, GST and totals, invoices, Khata, inventory audit, or Counter Rescue. Try asking “How do I place an order?” or tap one of the suggested questions.';
  }

  function ask(question) {
    var clean = question.trim();
    if (!clean) return;
    addMessage(clean, 'user');
    addMessage(answerQuestion(clean), 'bot');
  }

  toggle.addEventListener('click', function () {
    setOpen(panel.hidden);
  });

  closeButton.addEventListener('click', function () {
    setOpen(false);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    ask(input.value);
    input.value = '';
    input.focus();
  });

  var promptButtons = panel.querySelectorAll('[data-question]');
  for (var i = 0; i < promptButtons.length; i++) {
    promptButtons[i].addEventListener('click', function () {
      ask(this.getAttribute('data-question'));
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });
}());
