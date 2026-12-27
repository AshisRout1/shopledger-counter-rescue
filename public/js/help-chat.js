(function () {
  var toggle = document.getElementById('help-chat-toggle');
  var panel = document.getElementById('help-chat');
  var closeButton = document.getElementById('help-chat-close');
  var form = document.getElementById('help-chat-form');
  var input = document.getElementById('help-chat-input');
  var messages = document.getElementById('help-chat-messages');

  if (!toggle || !panel || !form || !input || !messages) return;

  var products = [];
  var catalogLoaded = false;
  var draft = null;
  var placing = false;
  var reviewVersion = 0;
  var answers = [
    {
      match: /rescue|alternative|substitute|swap|out of stock|stock.?out/,
      text: 'In New Order, find an out-of-stock item and choose “Find a same-slab swap”. Counter Rescue lists alternatives with the same GST rate and enough sellable stock, preferring the same category and a closer price. Choose one, then review the updated bill with the customer before placing the order.'
    },
    {
      match: /coupon|promo|discount|save10|flat50|welcome|wholesale15/,
      text: 'Enter a promo code in an order draft, or tap a promo chip in New Order. SAVE10 gives 10% off from ₹500, capped at ₹150; FLAT50 gives ₹50 off from ₹300; WELCOME gives 5% off up to ₹100; WHOLESALE15 gives 15% off from ₹2,000, capped at ₹400. The checkout preview checks the code.'
    },
    {
      match: /gst|tax|slab|total|price|amount/,
      text: 'Checkout shows gross subtotal, coupon discount, GST, and net payable. It applies the coupon across the lines, then calculates GST using each item’s GST slab. The order assistant fetches this same checkout preview before asking you to place the order.'
    },
    {
      match: /invoice|print|receipt/,
      text: 'Open Order History and use the Invoice action for an order. The printable GST invoice shows HSN, GST slab, tax figures, coupon, and total. Use Print Invoice on that page to print or save it.'
    },
    {
      match: /khata|credit|settle|payment received|balance due/,
      text: 'For a Khata order, say “payment khata” and “customer <registered name>” in the chat draft. The server checks the selected account and credit limit when you confirm. Open Customer Khata to review balances or record a settlement.'
    },
    {
      match: /inventory|audit|reserved|physical stock|reconciliation/,
      text: 'Open Inventory & GST Audit to review physical stock, reserved stock, sellable quantity, GST slabs, and invoice-versus-ledger reconciliation. The top alert also opens that audit view.'
    },
    {
      match: /order|checkout|bill|cart|place/,
      text: 'I can build and place an order here. Try “order 2 Indrayani Basmati Rice 5kg”. I’ll show the checkout totals and ask you to confirm before stock or Khata changes.'
    }
  ];

  function request(method, url, data, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url);
    if (data) xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = function () {
      var result;
      try { result = JSON.parse(xhr.responseText); }
      catch (error) { result = { error: 'The server returned an unreadable response.' }; }
      callback(xhr.status, result);
    };
    xhr.onerror = function () { callback(0, { error: 'Could not reach the ShopLedger server. Try again.' }); };
    xhr.send(data ? JSON.stringify(data) : null);
  }

  function money(value) {
    return '₹' + Number(value || 0).toFixed(2);
  }

  function normalize(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function addMessage(text, kind) {
    var bubble = document.createElement('p');
    bubble.className = 'help-chat-bubble ' + kind;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }

  function addAction(label, className, onClick) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'help-chat-action' + (className ? ' ' + className : '');
    button.textContent = label;
    button.addEventListener('click', onClick);
    messages.appendChild(button);
    messages.scrollTop = messages.scrollHeight;
    return button;
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) input.focus();
    else toggle.focus();
  }

  function catalogHint() {
    var available = products.filter(function (product) { return Number(product.sellable) > 0; }).slice(0, 5);
    if (!available.length) return '';
    return ' Try one of these: ' + available.map(function (product) {
      return product.name + ' (' + money(product.price) + ')';
    }).join('; ') + '.';
  }

  function findProduct(text) {
    var query = normalize(text);
    var ranked = [];
    var ignored = { 'order': 1, 'buy': 1, 'add': 1, 'want': 1, 'need': 1, 'please': 1, 'the': 1, 'some': 1, 'item': 1, 'items': 1, 'product': 1, 'products': 1, 'to': 1, 'me': 1, 'and': 1 };
    var queryWords = query.split(' ').filter(function (word) { return word.length > 1 && !ignored[word] && !/^\d/.test(word); });

    products.forEach(function (product) {
      var name = normalize(product.name);
      var sku = normalize(product.sku);
      if (sku && query.indexOf(sku) !== -1) {
        ranked.push({ product: product, score: 100 });
        return;
      }
      if (name && query.indexOf(name) !== -1) {
        ranked.push({ product: product, score: 90 + name.length / 100 });
        return;
      }
      var words = name.split(' ').filter(function (word) { return word.length > 2 && !/^\d/.test(word); });
      var hits = words.filter(function (word) { return queryWords.indexOf(word) !== -1; }).length;
      if (hits) ranked.push({ product: product, score: hits / Math.max(words.length, 1) });
    });

    ranked.sort(function (a, b) { return b.score - a.score; });
    if (!ranked.length) return { product: null, ambiguous: [] };
    if (ranked.length > 1 && ranked[0].score === ranked[1].score && ranked[0].score < 90) {
      return { product: null, ambiguous: ranked.slice(0, 4).map(function (entry) { return entry.product; }) };
    }
    return { product: ranked[0].product, ambiguous: [] };
  }

  function quantityFrom(text, product) {
    var remaining = String(text || '');
    if (product.name) remaining = remaining.replace(new RegExp(product.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ');
    if (product.sku) remaining = remaining.replace(new RegExp(product.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ');
    var match = remaining.match(/\bx\s*(\d{1,3})\b/i) || remaining.match(/(?:^|\s)(\d{1,3})(?=\s|$|x|qty|unit)/i);
    return match ? Math.max(1, Math.min(999, parseInt(match[1], 10))) : 1;
  }

  function ensureDraft() {
    if (!draft) draft = { items: [], coupon: '', paymentMode: 'cash', customer: '', customerId: null, status: 'completed' };
  }

  function draftItems() {
    return draft.items.map(function (item) { return { id: item.id, qty: item.qty }; });
  }

  function renderReview(totals, couponStatus) {
    if (!draft) return;
    reviewVersion += 1;
    var version = reviewVersion;
    var lines = draft.items.map(function (item) {
      return item.name + ' × ' + item.qty + ' — ' + money(Number(item.price) * item.qty);
    });
    var detail = 'Order review\n' + lines.join('\n') + '\nGross subtotal: ' + money(totals.subtotal) +
      '\nCoupon discount: −' + money(totals.discount) + '\nGST: ' + money(totals.tax) +
      '\nNet payable: ' + money(totals.total) + '\nPayment: ' + draft.paymentMode.toUpperCase() +
      (draft.customer ? '\nCustomer: ' + draft.customer : '') +
      (draft.coupon ? '\nCoupon: ' + draft.coupon : '');
    if (couponStatus && !couponStatus.valid) detail += '\nCoupon issue: ' + couponStatus.error + '\nRemove or change the coupon before placing this order.';
    addMessage(detail, 'bot');
    if (couponStatus && !couponStatus.valid) return;
    if (draft.paymentMode === 'khata' && !draft.customerId) {
      addMessage('Khata needs a registered customer. Type “customer <registered name>” before placing this order.', 'bot');
      return;
    }
    addAction('Place this order · ' + money(totals.total), 'primary', function () {
      if (!draft || version !== reviewVersion) {
        addMessage('This review is out of date. Type “review” to check the current draft again.', 'bot');
        return;
      }
      placeOrder(version);
    });
    addAction('Clear order draft', '', function () {
      draft = null;
      reviewVersion += 1;
      addMessage('Order draft cleared. Start another with “order 2 <product name>”.', 'bot');
    });
  }

  function reviewOrder() {
    if (!draft || !draft.items.length) {
      addMessage('Your order draft is empty. Try “order 2 Indrayani Basmati Rice 5kg”.', 'bot');
      return;
    }
    var requestedVersion = reviewVersion;
    request('POST', '/api/pricing/preview', { items: draftItems(), coupon: draft.coupon }, function (status, result) {
      if (!draft || requestedVersion !== reviewVersion) return;
      if (status !== 200 || !result.totals) {
        addMessage(result.error || 'Could not calculate this checkout. Please try again.', 'bot');
        return;
      }
      renderReview(result.totals, result.couponStatus);
    });
  }

  function placeOrder(version) {
    if (placing) return;
    placing = true;
    var buttons = messages.querySelectorAll('.help-chat-action');
    for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
    request('POST', '/api/orders', {
      items: draftItems(),
      customer: draft.customer,
      customerId: draft.customerId,
      paymentMode: draft.paymentMode,
      status: draft.status,
      coupon: draft.coupon
    }, function (status, result) {
      if (!draft || version !== reviewVersion) return;
      if (status !== 201) {
        placing = false;
        addMessage((result && result.error ? result.error : 'Order could not be placed.') + ' Your draft is still here. Adjust it and review again.', 'bot');
        reviewVersion += 1;
        return;
      }
      placing = false;
      draft = null;
      reviewVersion += 1;
      addMessage('Order #' + result.id + ' is placed. Total: ' + money(result.total) + '. Stock and the selected payment ledger were updated.', 'bot');
      if (typeof window.loadProducts === 'function') window.loadProducts();
      if (typeof window.loadDashboardSummary === 'function') window.loadDashboardSummary();
      if (typeof window.loadCustomersDropdown === 'function') window.loadCustomersDropdown();
      var link = document.createElement('a');
      link.className = 'help-chat-invoice-link';
      link.href = '/orders/' + encodeURIComponent(result.id) + '/invoice';
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Open GST invoice';
      messages.appendChild(link);
      messages.scrollTop = messages.scrollHeight;
    });
  }

  function addProduct(text, result) {
    if (result.ambiguous && result.ambiguous.length) {
      addMessage('I found a few matches. Please type the full product name or SKU:\n' + result.ambiguous.map(function (product) { return product.name + ' — ' + product.sku; }).join('\n'), 'bot');
      return;
    }
    if (!result.product) {
      if (!catalogLoaded) {
        addMessage('I’m still loading the product catalog. Please try that item again in a moment.', 'bot');
        return;
      }
      addMessage('I couldn’t match that to a catalog item. Type a product name or SKU.' + catalogHint(), 'bot');
      return;
    }
    var product = result.product;
    var quantity = quantityFrom(text, product);
    var current = draft && draft.items.find(function (item) { return item.id === product.id; });
    var nextQuantity = quantity + (current ? current.qty : 0);
    var available = Number(product.sellable != null ? product.sellable : product.stock);
    if (available <= 0 || nextQuantity > available) {
      addMessage(product.name + ' has ' + Math.max(0, available - (current ? current.qty : 0)) + ' available for this draft. Reduce the quantity or choose another item.', 'bot');
      return;
    }
    ensureDraft();
    if (current) current.qty = nextQuantity;
    else draft.items.push({ id: product.id, sku: product.sku, name: product.name, price: Number(product.price), qty: quantity });
    reviewVersion += 1;
    addMessage('Added ' + quantity + ' × ' + product.name + '. Add another item, say “coupon SAVE10”, “payment upi”, or type “review”.', 'bot');
    reviewOrder();
  }

  function handleDraftCommand(text) {
    var lower = text.toLowerCase().trim();
    if (/^(review|checkout|show (the )?(order|total)|place order)$/.test(lower)) {
      reviewOrder();
      return true;
    }
    if (/^(clear|cancel|discard)( order| draft| cart)?$/.test(lower)) {
      draft = null;
      reviewVersion += 1;
      addMessage('Order draft cleared. No order was placed.', 'bot');
      return true;
    }
    if (/^remove (the )?(coupon|promo)$/.test(lower) || /^(coupon|promo) (none|remove|off)$/.test(lower)) {
      draft.coupon = '';
      reviewVersion += 1;
      addMessage('Coupon removed from this draft.', 'bot');
      reviewOrder();
      return true;
    }
    if (/^remove\b/.test(lower)) {
      var removeTarget = findProduct(lower.replace(/^remove\s+/, ''));
      if (!removeTarget.product) {
        addMessage('Tell me the catalog item to remove, for example “remove Indrayani Basmati Rice 5kg”.', 'bot');
        return true;
      }
      var removeLine = draft.items.find(function (item) { return item.id === removeTarget.product.id; });
      if (!removeLine) {
        addMessage(removeTarget.product.name + ' isn’t in this draft.', 'bot');
        return true;
      }
      var removeQtyMatch = lower.match(/^remove\s+(\d{1,3})\s+/);
      if (removeQtyMatch && parseInt(removeQtyMatch[1], 10) < removeLine.qty) removeLine.qty -= parseInt(removeQtyMatch[1], 10);
      else draft.items = draft.items.filter(function (item) { return item.id !== removeTarget.product.id; });
      reviewVersion += 1;
      addMessage('Updated the draft. I’m refreshing the checkout preview.', 'bot');
      if (draft.items.length) reviewOrder();
      else addMessage('The draft is empty now. Add an item or clear the draft.', 'bot');
      return true;
    }
    var couponMatch = lower.match(/\b(?:coupon|promo)\s+([a-z0-9]+)/i) || lower.match(/\b(save10|flat50|welcome|wholesale15)\b/i);
    if (/^(remove|clear|no) (the )?(coupon|promo)$/.test(lower) || /^(coupon|promo) (none|remove|off)$/.test(lower)) {
      draft.coupon = '';
      reviewVersion += 1;
      addMessage('Coupon removed from this draft.', 'bot');
      reviewOrder();
      return true;
    }
    if (couponMatch) {
      draft.coupon = (couponMatch[1] || couponMatch[0]).toUpperCase();
      reviewVersion += 1;
      addMessage('Coupon set to ' + draft.coupon + '. I’m checking it against the current draft.', 'bot');
      reviewOrder();
      return true;
    }
    var paymentMatch = lower.match(/\b(?:payment|pay|mode|use)(?:\s+(?:with|via))?\s+(cash|upi|khata)\b/i) || lower.match(/\b(cash|upi|khata)\s+(?:payment|mode)\b/i);
    if (paymentMatch) {
      draft.paymentMode = paymentMatch[1].toLowerCase();
      reviewVersion += 1;
      addMessage('Payment mode set to ' + draft.paymentMode.toUpperCase() + (draft.paymentMode === 'khata' && !draft.customerId ? '. Now type “customer <registered name>”.' : '.'), 'bot');
      reviewOrder();
      return true;
    }
    var customerMatch = lower.match(/\bcustomer\s+(.+)/i);
    if (customerMatch) {
      var wanted = normalize(customerMatch[1]);
      var activeDraft = draft;
      var customerRequestVersion = reviewVersion;
      request('GET', '/api/customers', null, function (status, result) {
        if (activeDraft !== draft || customerRequestVersion !== reviewVersion) return;
        var list = status === 200 && result && result.customers ? result.customers : [];
        var matches = list.filter(function (customer) { return normalize(customer.name) === wanted; });
        if (matches.length !== 1) {
          addMessage(matches.length ? 'That customer name is ambiguous. Please use the exact registered name.' : 'I couldn’t find that exact registered customer. For Khata, use the registered account name; cash and UPI orders can use a walk-in name.', 'bot');
          return;
        }
        draft.customer = matches[0].name;
        draft.customerId = matches[0].id;
        reviewVersion += 1;
        addMessage('Customer set to ' + draft.customer + '. The server will validate the Khata limit if you use Khata payment.', 'bot');
        reviewOrder();
      });
      return true;
    }
    return false;
  }

  function answerQuestion(question) {
    var normalized = question.toLowerCase();
    for (var i = 0; i < answers.length; i++) {
      if (answers[i].match.test(normalized)) return answers[i].text;
    }
    return 'I can take an order or help with coupons, GST, invoices, Khata, inventory, and Counter Rescue. For an order, try “order 2 Indrayani Basmati Rice 5kg”.';
  }

  function ask(question) {
    var clean = question.trim();
    if (!clean) return;
    if (placing) {
      addMessage('Please wait while the order is being submitted.', 'bot');
      return;
    }
    addMessage(clean, 'user');

    var orderIntent = /\b(order|buy|add|need|want|purchase)\b/i.test(clean);
    var match = findProduct(clean);
    if (match.product || match.ambiguous.length) {
      if (orderIntent) {
        ensureDraft();
        addProduct(clean, match);
        return;
      }
    }
    if (draft && handleDraftCommand(clean)) return;
    if (draft && match.product) {
      addMessage('To add that item to your draft, start with “add”, for example “add 2 ' + match.product.name + '”.', 'bot');
      return;
    }
    if (orderIntent) {
      ensureDraft();
      addMessage('Tell me one item and quantity at a time, for example “order 2 Indrayani Basmati Rice 5kg”. You can add a coupon or payment mode next. Type “review” when the draft is ready.', 'bot');
      return;
    }
    addMessage(answerQuestion(clean), 'bot');
  }

  toggle.addEventListener('click', function () { setOpen(panel.hidden); });
  closeButton.addEventListener('click', function () { setOpen(false); });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    ask(input.value);
    input.value = '';
    input.focus();
  });

  var promptButtons = panel.querySelectorAll('[data-question]');
  for (var i = 0; i < promptButtons.length; i++) {
    promptButtons[i].addEventListener('click', function () { ask(this.getAttribute('data-question')); });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  request('GET', '/api/products', null, function (status, result) {
    catalogLoaded = true;
    if (status === 200 && Array.isArray(result)) products = result;
  });

  window.setTimeout(function () { setOpen(true); }, 650);
}());
