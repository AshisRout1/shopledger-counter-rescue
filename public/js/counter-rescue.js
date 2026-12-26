(function (root) {
  function normalizeQuantity(value) {
    var quantity = Math.floor(Number(value));
    return isFinite(quantity) && quantity > 0 ? quantity : 1;
  }

  function getSellable(product) {
    if (!product) return 0;
    var value = Number(product.sellable != null ? product.sellable : product.stock);
    return isFinite(value) ? Math.max(0, value) : 0;
  }

  function getCartQuantity(quantities, productId) {
    var value = Number((quantities || {})[productId] || 0);
    return isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function escapeHtml(value) {
    var entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return entities[character];
    });
  }

  function findCandidates(source, products, requestedQuantity, cartQuantities) {
    if (!source || !Array.isArray(products)) return [];

    var quantity = normalizeQuantity(requestedQuantity);
    var gstRate = Number(source.gstPercent);
    var sourcePrice = Number(source.price);
    if (!isFinite(gstRate) || !isFinite(sourcePrice)) return [];

    return products.filter(function (product) {
      if (!product || product.id == null || product.id == source.id) return false;
      if (Number(product.gstPercent) !== gstRate || !isFinite(Number(product.price))) return false;

      var sellable = getSellable(product);
      return sellable >= quantity && getCartQuantity(cartQuantities, product.id) + quantity <= sellable;
    }).sort(function (a, b) {
      var aCategory = a.category === source.category ? 0 : 1;
      var bCategory = b.category === source.category ? 0 : 1;
      if (aCategory !== bCategory) return aCategory - bCategory;

      var priceDistance = Math.abs(Number(a.price) - sourcePrice) - Math.abs(Number(b.price) - sourcePrice);
      if (priceDistance !== 0) return priceDistance;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  }

  function isEligibleCandidate(source, products, candidateId, requestedQuantity, cartQuantities) {
    return findCandidates(source, products, requestedQuantity, cartQuantities).some(function (product) {
      return product.id == candidateId;
    });
  }

  function applySwap(cartQuantities, sourceId, candidateId, requestedQuantity) {
    var next = {};
    var current = cartQuantities || {};
    Object.keys(current).forEach(function (productId) {
      next[productId] = current[productId];
    });

    if (sourceId == null || candidateId == null || sourceId == candidateId) return next;

    var quantity = normalizeQuantity(requestedQuantity);
    next[sourceId] = Math.max(0, getCartQuantity(current, sourceId) - quantity);
    next[candidateId] = getCartQuantity(current, candidateId) + quantity;
    return next;
  }

  root.ShopLedgerCounterRescue = {
    normalizeQuantity: normalizeQuantity,
    escapeHtml: escapeHtml,
    findCandidates: findCandidates,
    isEligibleCandidate: isEligibleCandidate,
    applySwap: applySwap
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = root.ShopLedgerCounterRescue;
  }
}(typeof window !== 'undefined' ? window : globalThis));
