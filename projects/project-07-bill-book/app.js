(() => {
  "use strict";

  const STORAGE_KEY = "bsrec_bill_book_state_v1";

  function round2(val) {
    return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
  }

  function formatRupees(val) {
    const num = round2(val || 0);
    const formatted = num.toLocaleString("en-IN", {
      minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
      maximumFractionDigits: 2
    });
    return `₹${formatted}`;
  }

  function localDateKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function calculateBillTotals(lines, discountType = "flat", discountValue = 0, taxPercent = 0) {
    const normalizedLines = (lines || []).map((line) => {
      const qty = Math.max(0, Number(line.qty) || 0);
      const unitPrice = Math.max(0, Number(line.unitPrice) || 0);
      return {
        ...line,
        qty,
        unitPrice,
        lineTotal: round2(qty * unitPrice)
      };
    });

    const subtotal = round2(normalizedLines.reduce((acc, l) => acc + l.lineTotal, 0));
    const rawDisc = Math.max(0, Number(discountValue) || 0);
    const discountAmount = discountType === "percent"
      ? round2(subtotal * Math.min(100, rawDisc) / 100)
      : round2(Math.min(subtotal, rawDisc));

    const taxableAmount = round2(Math.max(0, subtotal - discountAmount));
    const cleanTaxPct = Math.max(0, Number(taxPercent) || 0);
    const taxAmount = round2(taxableAmount * cleanTaxPct / 100);
    const grandTotal = round2(taxableAmount + taxAmount);

    return {
      lines: normalizedLines,
      subtotal,
      discountAmount,
      taxableAmount,
      taxPercent: cleanTaxPct,
      taxAmount,
      grandTotal
    };
  }

  function buildUpiUri({ upiId, shopName, amount, billNumber }) {
    const pa = encodeURIComponent(String(upiId || "shop@upi").trim());
    const pn = encodeURIComponent(String(shopName || "Shop").trim());
    const am = round2(amount || 0).toFixed(2);
    const tn = encodeURIComponent(`Bill #${billNumber}`);
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
  }

  function computeSalesSummary(bills, dateKey = null) {
    const filtered = dateKey
      ? (bills || []).filter((b) => localDateKey(b.createdAt) === dateKey)
      : (bills || []);
    const totalSales = round2(filtered.reduce((acc, b) => acc + (Number(b.grandTotal) || 0), 0));
    return {
      count: filtered.length,
      totalSales,
      bills: filtered
    };
  }

  function createDefaultData() {
    const now = Date.now();
    const todayOffset = (minsAgo) => now - minsAgo * 60 * 1000;
    return {
      shop: {
        name: "Sharma Stores",
        upiId: "sharmastores@okaxis",
        phone: "+91 98000 00104",
        address: "Main Market, Sector 4",
        defaultTaxPercent: 0,
        nextBillNumber: 105
      },
      catalog: [
        { id: "i1", name: "Rice", unit: "kg", price: 60 },
        { id: "i2", name: "Cooking Oil", unit: "L", price: 165 },
        { id: "i3", name: "Wheat Flour", unit: "kg", price: 48 },
        { id: "i4", name: "Sugar", unit: "kg", price: 45 },
        { id: "i5", name: "Tea Powder", unit: "250g", price: 120 },
        { id: "i6", name: "Milk", unit: "500ml", price: 28 },
        { id: "i7", name: "Bread", unit: "pack", price: 40 },
        { id: "i8", name: "Biscuits", unit: "pack", price: 20 }
      ],
      bills: [
        {
          id: "b104",
          billNumber: 104,
          customerName: "Walk-in",
          createdAt: todayOffset(15),
          lines: [
            { name: "Rice", qty: 2, unit: "kg", unitPrice: 60, lineTotal: 120 },
            { name: "Cooking Oil", qty: 1, unit: "L", unitPrice: 165, lineTotal: 165 }
          ],
          subtotal: 285,
          discountType: "flat",
          discountValue: 0,
          discountAmount: 0,
          taxPercent: 0,
          taxAmount: 0,
          grandTotal: 285
        },
        {
          id: "b103",
          billNumber: 103,
          customerName: "A. Verma",
          createdAt: todayOffset(90),
          lines: [
            { name: "Wheat Flour", qty: 5, unit: "kg", unitPrice: 48, lineTotal: 240 },
            { name: "Cooking Oil", qty: 2, unit: "L", unitPrice: 165, lineTotal: 330 },
            { name: "Sugar", qty: 2, unit: "kg", unitPrice: 45, lineTotal: 90 }
          ],
          subtotal: 660,
          discountType: "flat",
          discountValue: 20,
          discountAmount: 20,
          taxPercent: 0,
          taxAmount: 0,
          grandTotal: 640
        },
        {
          id: "b102",
          billNumber: 102,
          customerName: "Walk-in",
          createdAt: todayOffset(160),
          lines: [
            { name: "Tea Powder", qty: 1, unit: "250g", unitPrice: 120, lineTotal: 120 }
          ],
          subtotal: 120,
          discountType: "flat",
          discountValue: 0,
          discountAmount: 0,
          taxPercent: 0,
          taxAmount: 0,
          grandTotal: 120
        },
        {
          id: "b101",
          billNumber: 101,
          customerName: "M. Patel",
          createdAt: todayOffset(240),
          lines: [
            { name: "Rice", qty: 10, unit: "kg", unitPrice: 60, lineTotal: 600 },
            { name: "Sugar", qty: 5, unit: "kg", unitPrice: 45, lineTotal: 225 },
            { name: "Tea Powder", qty: 1, unit: "250g", unitPrice: 120, lineTotal: 120 }
          ],
          subtotal: 945,
          discountType: "flat",
          discountValue: 30,
          discountAmount: 30,
          taxPercent: 0,
          taxAmount: 0,
          grandTotal: 915
        }
      ]
    };
  }

  /* -------------------- Browser App Controller -------------------- */

  if (typeof document !== "undefined") {
    const els = {
      headerShopName: document.getElementById("headerShopName"),
      installAppBtn: document.getElementById("installAppBtn"),
      offlineBadge: document.getElementById("offlineBadge"),

      navBtns: document.querySelectorAll(".nav-btn"),
      tabNewBill: document.getElementById("tabNewBill"),
      tabHistory: document.getElementById("tabHistory"),
      tabItems: document.getElementById("tabItems"),
      tabShop: document.getElementById("tabShop"),

      draftBillNo: document.getElementById("draftBillNo"),
      customerInput: document.getElementById("customerInput"),
      quickItemsGrid: document.getElementById("quickItemsGrid"),
      toggleCustomItemBtn: document.getElementById("toggleCustomItemBtn"),
      customItemForm: document.getElementById("customItemForm"),
      customName: document.getElementById("customName"),
      customQty: document.getElementById("customQty"),
      customUnit: document.getElementById("customUnit"),
      customPrice: document.getElementById("customPrice"),

      draftLineCount: document.getElementById("draftLineCount"),
      clearDraftBtn: document.getElementById("clearDraftBtn"),
      draftLinesList: document.getElementById("draftLinesList"),
      discountValueInput: document.getElementById("discountValueInput"),
      discountTypeSelect: document.getElementById("discountTypeSelect"),
      taxPercentInput: document.getElementById("taxPercentInput"),
      sumSubtotal: document.getElementById("sumSubtotal"),
      sumDiscount: document.getElementById("sumDiscount"),
      sumTax: document.getElementById("sumTax"),
      sumGrandTotal: document.getElementById("sumGrandTotal"),
      generateBillBtn: document.getElementById("generateBillBtn"),

      salesFilterLabel: document.getElementById("salesFilterLabel"),
      salesTotalAmount: document.getElementById("salesTotalAmount"),
      salesBillCount: document.getElementById("salesBillCount"),
      filterTodayBtn: document.getElementById("filterTodayBtn"),
      filterAllBtn: document.getElementById("filterAllBtn"),
      exportHistoryBtn: document.getElementById("exportHistoryBtn"),
      newBillFromHistoryBtn: document.getElementById("newBillFromHistoryBtn"),
      historySearchInput: document.getElementById("historySearchInput"),
      historyList: document.getElementById("historyList"),

      catalogForm: document.getElementById("catalogForm"),
      catEditId: document.getElementById("catEditId"),
      catNameInput: document.getElementById("catNameInput"),
      catPriceInput: document.getElementById("catPriceInput"),
      catUnitInput: document.getElementById("catUnitInput"),
      catSaveBtn: document.getElementById("catSaveBtn"),
      catCancelEditBtn: document.getElementById("catCancelEditBtn"),
      catalogCount: document.getElementById("catalogCount"),
      catalogList: document.getElementById("catalogList"),

      shopForm: document.getElementById("shopForm"),
      shopNameInput: document.getElementById("shopNameInput"),
      shopUpiInput: document.getElementById("shopUpiInput"),
      shopPhoneInput: document.getElementById("shopPhoneInput"),
      shopTaxInput: document.getElementById("shopTaxInput"),
      shopAddressInput: document.getElementById("shopAddressInput"),
      shopNextBillInput: document.getElementById("shopNextBillInput"),
      shopSavedMsg: document.getElementById("shopSavedMsg"),
      loadSampleDataBtn: document.getElementById("loadSampleDataBtn"),
      resetAllDataBtn: document.getElementById("resetAllDataBtn"),

      receiptModal: document.getElementById("receiptModal"),
      closeReceiptBtn: document.getElementById("closeReceiptBtn"),
      recShopTitle: document.getElementById("recShopTitle"),
      recDateLine: document.getElementById("recDateLine"),
      recBillNo: document.getElementById("recBillNo"),
      recCustomerLine: document.getElementById("recCustomerLine"),
      recItemsList: document.getElementById("recItemsList"),
      recBreakdown: document.getElementById("recBreakdown"),
      recGrandTotal: document.getElementById("recGrandTotal"),
      upiQrCanvas: document.getElementById("upiQrCanvas"),
      upiUriText: document.getElementById("upiUriText"),
      shareWhatsAppBtn: document.getElementById("shareWhatsAppBtn"),
      downloadReceiptPngBtn: document.getElementById("downloadReceiptPngBtn")
    };

    let state = loadState();
    let draft = createFreshDraft();
    let historyFilter = "today";
    let activeReceiptBill = null;
    let deferredInstallPrompt = null;

    function createFreshDraft() {
      return {
        customerName: "",
        lines: [],
        discountType: "flat",
        discountValue: 0,
        taxPercent: Number(state?.shop?.defaultTaxPercent) || 0
      };
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.shop && Array.isArray(parsed?.catalog) && Array.isArray(parsed?.bills)) {
            return parsed;
          }
        }
      } catch (err) {
        console.warn("Could not read saved Bill Book state:", err);
      }
      const fresh = createDefaultData();
      saveState(fresh);
      return fresh;
    }

    function saveState(target = state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
      } catch (err) {
        console.warn("Failed to save Bill Book state:", err);
      }
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function switchTab(tabName) {
      els.tabNewBill.hidden = tabName !== "NewBill";
      els.tabHistory.hidden = tabName !== "History";
      els.tabItems.hidden = tabName !== "Items";
      els.tabShop.hidden = tabName !== "Shop";
      els.navBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabName));

      if (tabName === "History") renderHistory();
      if (tabName === "Items") renderCatalog();
      if (tabName === "Shop") renderShopForm();
    }

    function addLineItem(name, unit, unitPrice, qty = 1) {
      const existing = draft.lines.find(
        (l) => l.name.toLowerCase() === name.toLowerCase() && l.unitPrice === Number(unitPrice)
      );
      if (existing) {
        existing.qty = round2(existing.qty + Number(qty));
      } else {
        draft.lines.push({
          name,
          unit: unit || "pc",
          unitPrice: round2(unitPrice),
          qty: round2(qty)
        });
      }
      renderDraft();
    }

    function renderQuickItems() {
      if (state.catalog.length === 0) {
        els.quickItemsGrid.innerHTML = `<p class="empty-state">No saved items yet. Add items in the Items tab.</p>`;
        return;
      }
      els.quickItemsGrid.innerHTML = state.catalog
        .map(
          (item) => `
          <button type="button" class="quick-item-btn" data-item-id="${escapeHtml(item.id)}">
            <div>
              <span class="qi-name">${escapeHtml(item.name)}</span>
              <span class="qi-unit">per ${escapeHtml(item.unit)}</span>
            </div>
            <span class="qi-price">${formatRupees(item.price)}</span>
          </button>
        `
        )
        .join("");

      els.quickItemsGrid.querySelectorAll(".quick-item-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = state.catalog.find((c) => c.id === btn.dataset.itemId);
          if (item) addLineItem(item.name, item.unit, item.price, 1);
        });
      });
    }

    function renderDraft() {
      els.headerShopName.textContent = state.shop.name;
      els.draftBillNo.textContent = `#${state.shop.nextBillNumber}`;
      els.draftLineCount.textContent = String(draft.lines.length);

      const calc = calculateBillTotals(
        draft.lines,
        draft.discountType,
        draft.discountValue,
        draft.taxPercent
      );

      if (calc.lines.length === 0) {
        els.draftLinesList.innerHTML = `<p class="empty-state">Tap items above to add them to this bill.</p>`;
      } else {
        els.draftLinesList.innerHTML = calc.lines
          .map(
            (line, idx) => `
            <div class="line-row">
              <div class="line-info">
                <div class="line-title">${escapeHtml(line.name)}</div>
                <div class="line-sub">${formatRupees(line.unitPrice)} / ${escapeHtml(line.unit)}</div>
              </div>
              <div class="line-controls">
                <div class="stepper">
                  <button type="button" data-act="dec" data-idx="${idx}" aria-label="Decrease quantity">−</button>
                  <span>${line.qty}</span>
                  <button type="button" data-act="inc" data-idx="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <span class="line-amount">${formatRupees(line.lineTotal)}</span>
                <button type="button" class="remove-btn" data-act="del" data-idx="${idx}" aria-label="Remove item">✕</button>
              </div>
            </div>
          `
          )
          .join("");

        els.draftLinesList.querySelectorAll("button[data-act]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.idx);
            const act = btn.dataset.act;
            if (act === "inc") {
              draft.lines[idx].qty = round2(draft.lines[idx].qty + 1);
            } else if (act === "dec") {
              if (draft.lines[idx].qty <= 1) draft.lines.splice(idx, 1);
              else draft.lines[idx].qty = round2(draft.lines[idx].qty - 1);
            } else if (act === "del") {
              draft.lines.splice(idx, 1);
            }
            renderDraft();
          });
        });
      }

      els.sumSubtotal.textContent = formatRupees(calc.subtotal);
      els.sumDiscount.textContent = `−${formatRupees(calc.discountAmount)}`;
      els.sumTax.textContent = `+${formatRupees(calc.taxAmount)}`;
      els.sumGrandTotal.textContent = formatRupees(calc.grandTotal);
      els.generateBillBtn.disabled = calc.lines.length === 0;
    }

    function saveCurrentBillAndOpenReceipt() {
      if (draft.lines.length === 0) return;
      const calc = calculateBillTotals(
        draft.lines,
        draft.discountType,
        draft.discountValue,
        draft.taxPercent
      );
      const billNumber = Number(state.shop.nextBillNumber) || 1;
      const bill = {
        id: `b_${Date.now()}`,
        billNumber,
        customerName: els.customerInput.value.trim() || "Walk-in",
        createdAt: Date.now(),
        lines: calc.lines,
        subtotal: calc.subtotal,
        discountType: draft.discountType,
        discountValue: Number(draft.discountValue) || 0,
        discountAmount: calc.discountAmount,
        taxPercent: calc.taxPercent,
        taxAmount: calc.taxAmount,
        grandTotal: calc.grandTotal
      };

      state.bills.unshift(bill);
      state.shop.nextBillNumber = billNumber + 1;
      saveState();

      // Reset draft for next customer
      draft = createFreshDraft();
      els.customerInput.value = "";
      els.discountValueInput.value = "0";
      els.discountTypeSelect.value = "flat";
      els.taxPercentInput.value = String(draft.taxPercent);
      renderDraft();

      openReceiptModal(bill);
    }

    function openReceiptModal(bill) {
      activeReceiptBill = bill;
      els.recShopTitle.textContent = state.shop.name;
      els.recDateLine.textContent = new Date(bill.createdAt).toLocaleString();
      els.recBillNo.textContent = `#${bill.billNumber}`;

      if (bill.customerName && bill.customerName !== "Walk-in") {
        els.recCustomerLine.textContent = `Customer: ${bill.customerName}`;
        els.recCustomerLine.hidden = false;
      } else {
        els.recCustomerLine.hidden = true;
      }

      els.recItemsList.innerHTML = bill.lines
        .map(
          (l) => `
          <div class="rec-line">
            <span>${escapeHtml(l.name)} ${l.qty} ${escapeHtml(l.unit)}</span>
            <span>${formatRupees(l.lineTotal)}</span>
          </div>
        `
        )
        .join("");

      const breakdownRows = [];
      if (bill.discountAmount > 0 || bill.taxAmount > 0) {
        breakdownRows.push(`<div class="rec-line"><span>Subtotal</span><span>${formatRupees(bill.subtotal)}</span></div>`);
      }
      if (bill.discountAmount > 0) {
        breakdownRows.push(`<div class="rec-line"><span>Discount</span><span>−${formatRupees(bill.discountAmount)}</span></div>`);
      }
      if (bill.taxAmount > 0) {
        breakdownRows.push(`<div class="rec-line"><span>Tax (${bill.taxPercent}%)</span><span>+${formatRupees(bill.taxAmount)}</span></div>`);
      }
      els.recBreakdown.innerHTML = breakdownRows.join("");
      els.recBreakdown.hidden = breakdownRows.length === 0;

      els.recGrandTotal.textContent = formatRupees(bill.grandTotal);

      const upiUri = buildUpiUri({
        upiId: state.shop.upiId,
        shopName: state.shop.name,
        amount: bill.grandTotal,
        billNumber: bill.billNumber
      });
      els.upiUriText.textContent = upiUri;
      window.OfflineQR.drawQrToCanvas(els.upiQrCanvas, upiUri, 200, 3);
      els.receiptModal.hidden = false;
    }

    function renderReceiptImageBlob(bill) {
      return new Promise((resolve) => {
        const w = 620;
        const padding = 36;
        const lineHeight = 32;
        const extraBreakdown = (bill.discountAmount > 0 ? 1 : 0) + (bill.taxAmount > 0 ? 1 : 0) + (bill.discountAmount > 0 || bill.taxAmount > 0 ? 1 : 0);
        const h = 360 + bill.lines.length * lineHeight + extraBreakdown * 28 + 230;

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        let y = 58;
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 28px system-ui, sans-serif";
        ctx.fillText(state.shop.name, padding, y);

        ctx.fillStyle = "#475569";
        ctx.font = "bold 22px system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`#${bill.billNumber}`, w - padding, y);
        ctx.textAlign = "left";

        y += 26;
        ctx.font = "16px system-ui, sans-serif";
        ctx.fillStyle = "#64748b";
        ctx.fillText(new Date(bill.createdAt).toLocaleString(), padding, y);
        if (state.shop.phone) {
          ctx.textAlign = "right";
          ctx.fillText(state.shop.phone, w - padding, y);
          ctx.textAlign = "left";
        }

        y += 24;
        ctx.strokeStyle = "#cbd5e1";
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(w - padding, y);
        ctx.stroke();
        ctx.setLineDash([]);

        y += 34;
        ctx.font = "19px system-ui, sans-serif";
        ctx.fillStyle = "#0f172a";
        for (const l of bill.lines) {
          ctx.fillText(`${l.name} (${l.qty} ${l.unit})`, padding, y);
          ctx.textAlign = "right";
          ctx.fillText(formatRupees(l.lineTotal), w - padding, y);
          ctx.textAlign = "left";
          y += lineHeight;
        }

        if (extraBreakdown > 0) {
          y += 4;
          ctx.fillStyle = "#475569";
          ctx.font = "17px system-ui, sans-serif";
          ctx.fillText("Subtotal", padding, y);
          ctx.textAlign = "right";
          ctx.fillText(formatRupees(bill.subtotal), w - padding, y);
          ctx.textAlign = "left";
          y += 26;

          if (bill.discountAmount > 0) {
            ctx.fillText("Discount", padding, y);
            ctx.textAlign = "right";
            ctx.fillText(`−${formatRupees(bill.discountAmount)}`, w - padding, y);
            ctx.textAlign = "left";
            y += 26;
          }
          if (bill.taxAmount > 0) {
            ctx.fillText(`Tax (${bill.taxPercent}%)`, padding, y);
            ctx.textAlign = "right";
            ctx.fillText(`+${formatRupees(bill.taxAmount)}`, w - padding, y);
            ctx.textAlign = "left";
            y += 26;
          }
        }

        y += 8;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(w - padding, y);
        ctx.stroke();

        y += 34;
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText("Total", padding, y);
        ctx.textAlign = "right";
        ctx.fillText(formatRupees(bill.grandTotal), w - padding, y);
        ctx.textAlign = "left";

        // Draw UPI QR centered below total
        const upiUri = buildUpiUri({
          upiId: state.shop.upiId,
          shopName: state.shop.name,
          amount: bill.grandTotal,
          billNumber: bill.billNumber
        });
        const qrCanvas = document.createElement("canvas");
        window.OfflineQR.drawQrToCanvas(qrCanvas, upiUri, 200, 3);
        const qrX = Math.round((w - qrCanvas.width) / 2);
        const qrY = y + 26;
        ctx.drawImage(qrCanvas, qrX, qrY);

        ctx.fillStyle = "#475569";
        ctx.font = "15px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`Scan & Pay via UPI (${state.shop.upiId})`, w / 2, qrY + qrCanvas.height + 24);
        ctx.textAlign = "left";

        canvas.toBlob((blob) => resolve(blob), "image/png");
      });
    }

    function downloadBlob(filename, blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    async function shareReceiptOnWhatsApp() {
      if (!activeReceiptBill) return;
      const blob = await renderReceiptImageBlob(activeReceiptBill);
      const file = new File([blob], `bill-${activeReceiptBill.billNumber}.png`, { type: "image/png" });
      const textSummary = `${state.shop.name} — Bill #${activeReceiptBill.billNumber}\nTotal: ${formatRupees(activeReceiptBill.grandTotal)}`;

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `${state.shop.name} Bill #${activeReceiptBill.billNumber}`,
            text: textSummary
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }

      // Desktop fallback: save PNG image and offer WhatsApp text share if online
      downloadBlob(`bill-${activeReceiptBill.billNumber}.png`, blob);
      if (navigator.onLine) {
        const waUrl = `https://wa.me/?text=${encodeURIComponent(textSummary)}`;
        window.open(waUrl, "_blank", "noopener");
      }
    }

    function renderHistory() {
      const todayKey = localDateKey();
      const summary = computeSalesSummary(
        state.bills,
        historyFilter === "today" ? todayKey : null
      );

      els.salesFilterLabel.textContent = historyFilter === "today" ? "Today's Total Sales" : "All-Time Total Sales";
      els.salesTotalAmount.textContent = formatRupees(summary.totalSales);
      els.salesBillCount.textContent = `${summary.count} bill${summary.count === 1 ? "" : "s"}`;

      const query = els.historySearchInput.value.trim().toLowerCase();
      const visible = summary.bills.filter((b) => {
        if (!query) return true;
        return (
          `#${b.billNumber}`.includes(query) ||
          String(b.customerName || "").toLowerCase().includes(query)
        );
      });

      if (visible.length === 0) {
        els.historyList.innerHTML = `<p class="empty-state">No bills found for this view.</p>`;
        return;
      }

      els.historyList.innerHTML = visible
        .map(
          (b) => `
          <div class="history-item" data-bill-id="${escapeHtml(b.id)}">
            <div class="hi-main">
              <strong>#${b.billNumber} · ${escapeHtml(b.customerName || "Walk-in")}</strong>
              <div class="hi-meta">${new Date(b.createdAt).toLocaleString()} · ${b.lines.length} item(s)</div>
            </div>
            <div class="hi-right">
              <span class="hi-total">${formatRupees(b.grandTotal)}</span>
              <button type="button" class="remove-btn" data-del-bill="${escapeHtml(b.id)}" aria-label="Delete bill">🗑</button>
            </div>
          </div>
        `
        )
        .join("");

      els.historyList.querySelectorAll(".history-item").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("button[data-del-bill]")) return;
          const bill = state.bills.find((b) => b.id === row.dataset.billId);
          if (bill) openReceiptModal(bill);
        });
      });

      els.historyList.querySelectorAll("button[data-del-bill]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.bills = state.bills.filter((b) => b.id !== btn.dataset.delBill);
          saveState();
          renderHistory();
        });
      });
    }

    function renderCatalog() {
      els.catalogCount.textContent = String(state.catalog.length);
      if (state.catalog.length === 0) {
        els.catalogList.innerHTML = `<p class="empty-state">No items yet. Add your first item above.</p>`;
        return;
      }
      els.catalogList.innerHTML = state.catalog
        .map(
          (item) => `
          <div class="catalog-item">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <div class="hi-meta">${formatRupees(item.price)} / ${escapeHtml(item.unit)}</div>
            </div>
            <div class="hi-right">
              <button type="button" class="btn btn-secondary btn-sm" data-edit-cat="${escapeHtml(item.id)}">Edit</button>
              <button type="button" class="remove-btn" data-del-cat="${escapeHtml(item.id)}" aria-label="Delete item">✕</button>
            </div>
          </div>
        `
        )
        .join("");

      els.catalogList.querySelectorAll("button[data-edit-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = state.catalog.find((c) => c.id === btn.dataset.editCat);
          if (!item) return;
          els.catEditId.value = item.id;
          els.catNameInput.value = item.name;
          els.catPriceInput.value = String(item.price);
          els.catUnitInput.value = item.unit;
          els.catSaveBtn.textContent = "Update Item";
          els.catCancelEditBtn.hidden = false;
        });
      });

      els.catalogList.querySelectorAll("button[data-del-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.catalog = state.catalog.filter((c) => c.id !== btn.dataset.delCat);
          saveState();
          renderCatalog();
          renderQuickItems();
        });
      });
    }

    function renderShopForm() {
      els.shopNameInput.value = state.shop.name;
      els.shopUpiInput.value = state.shop.upiId;
      els.shopPhoneInput.value = state.shop.phone || "";
      els.shopTaxInput.value = String(state.shop.defaultTaxPercent || 0);
      els.shopAddressInput.value = state.shop.address || "";
      els.shopNextBillInput.value = String(state.shop.nextBillNumber || 1);
    }

    function updateOnlineBadge() {
      const online = navigator.onLine;
      els.offlineBadge.textContent = online ? "READY OFFLINE" : "FLIGHT MODE";
      els.offlineBadge.classList.toggle("is-online", online);
    }

    /* -------------------- Event Wiring -------------------- */

    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    els.toggleCustomItemBtn.addEventListener("click", () => {
      els.customItemForm.hidden = !els.customItemForm.hidden;
    });

    els.customItemForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.customName.value.trim();
      const qty = Number(els.customQty.value);
      const unit = els.customUnit.value.trim() || "pc";
      const price = Number(els.customPrice.value);
      if (!name || qty <= 0 || price < 0) return;
      addLineItem(name, unit, price, qty);
      els.customItemForm.reset();
      els.customQty.value = "1";
      els.customUnit.value = "pc";
      els.customItemForm.hidden = true;
    });

    els.clearDraftBtn.addEventListener("click", () => {
      draft = createFreshDraft();
      els.customerInput.value = "";
      els.discountValueInput.value = "0";
      els.taxPercentInput.value = String(draft.taxPercent);
      renderDraft();
    });

    els.discountValueInput.addEventListener("input", () => {
      draft.discountValue = Number(els.discountValueInput.value) || 0;
      renderDraft();
    });
    els.discountTypeSelect.addEventListener("change", () => {
      draft.discountType = els.discountTypeSelect.value;
      renderDraft();
    });
    els.taxPercentInput.addEventListener("input", () => {
      draft.taxPercent = Number(els.taxPercentInput.value) || 0;
      renderDraft();
    });

    els.generateBillBtn.addEventListener("click", saveCurrentBillAndOpenReceipt);
    els.closeReceiptBtn.addEventListener("click", () => {
      els.receiptModal.hidden = true;
    });
    els.shareWhatsAppBtn.addEventListener("click", shareReceiptOnWhatsApp);
    els.downloadReceiptPngBtn.addEventListener("click", async () => {
      if (!activeReceiptBill) return;
      const blob = await renderReceiptImageBlob(activeReceiptBill);
      downloadBlob(`bill-${activeReceiptBill.billNumber}.png`, blob);
    });

    els.filterTodayBtn.addEventListener("click", () => {
      historyFilter = "today";
      els.filterTodayBtn.classList.add("active");
      els.filterAllBtn.classList.remove("active");
      renderHistory();
    });
    els.filterAllBtn.addEventListener("click", () => {
      historyFilter = "all";
      els.filterAllBtn.classList.add("active");
      els.filterTodayBtn.classList.remove("active");
      renderHistory();
    });
    els.historySearchInput.addEventListener("input", renderHistory);
    els.newBillFromHistoryBtn.addEventListener("click", () => switchTab("NewBill"));
    els.exportHistoryBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.bills, null, 2)], { type: "application/json" });
      downloadBlob(`bill-history-${localDateKey()}.json`, blob);
    });

    els.catalogForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.catNameInput.value.trim();
      const price = round2(els.catPriceInput.value);
      const unit = els.catUnitInput.value.trim() || "pc";
      if (!name || price < 0) return;

      const editId = els.catEditId.value;
      if (editId) {
        const target = state.catalog.find((c) => c.id === editId);
        if (target) {
          target.name = name;
          target.price = price;
          target.unit = unit;
        }
      } else {
        state.catalog.push({ id: `item_${Date.now()}`, name, price, unit });
      }
      saveState();
      els.catalogForm.reset();
      els.catEditId.value = "";
      els.catUnitInput.value = "pc";
      els.catSaveBtn.textContent = "Save Item";
      els.catCancelEditBtn.hidden = true;
      renderCatalog();
      renderQuickItems();
    });

    els.catCancelEditBtn.addEventListener("click", () => {
      els.catalogForm.reset();
      els.catEditId.value = "";
      els.catUnitInput.value = "pc";
      els.catSaveBtn.textContent = "Save Item";
      els.catCancelEditBtn.hidden = true;
    });

    els.shopForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.shop.name = els.shopNameInput.value.trim() || "My Shop";
      state.shop.upiId = els.shopUpiInput.value.trim() || "shop@upi";
      state.shop.phone = els.shopPhoneInput.value.trim();
      state.shop.defaultTaxPercent = Math.max(0, Number(els.shopTaxInput.value) || 0);
      state.shop.address = els.shopAddressInput.value.trim();
      state.shop.nextBillNumber = Math.max(1, Math.round(Number(els.shopNextBillInput.value) || 1));
      saveState();
      renderDraft();
      els.shopSavedMsg.hidden = false;
      setTimeout(() => { els.shopSavedMsg.hidden = true; }, 2200);
    });

    els.loadSampleDataBtn.addEventListener("click", () => {
      state = createDefaultData();
      saveState();
      draft = createFreshDraft();
      renderQuickItems();
      renderDraft();
      renderShopForm();
    });

    els.resetAllDataBtn.addEventListener("click", () => {
      if (!window.confirm("Clear all saved bills from this device?")) return;
      state.bills = [];
      state.shop.nextBillNumber = 1;
      saveState();
      renderDraft();
      renderHistory();
    });

    // PWA Install & Service Worker
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      els.installAppBtn.hidden = false;
    });

    els.installAppBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      els.installAppBtn.hidden = true;
    });

    window.addEventListener("online", updateOnlineBadge);
    window.addEventListener("offline", updateOnlineBadge);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore registration errors when opened directly over file://
      });
    }

    // Initial render
    updateOnlineBadge();
    renderQuickItems();
    renderDraft();
  }

  /* -------------------- Node Export for Automated Verification -------------------- */

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      round2,
      formatRupees,
      calculateBillTotals,
      buildUpiUri,
      computeSalesSummary,
      createDefaultData
    };
  }
})();
