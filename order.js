const orderForm = document.querySelector("#order-form");

if (orderForm) {
  const orderTotal = document.querySelector("#order-total");
  const orderError = document.querySelector("#order-error");
  const orderResult = document.querySelector("#order-result");
  const orderSummary = document.querySelector("#order-summary");
  const currency = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  });

  function getSelectedItems() {
    return Array.from(orderForm.querySelectorAll('input[name="items"]:checked')).map((checkbox) => {
      const quantityInput = checkbox.closest(".order-item").querySelector("[data-quantity]");
      const quantity = Number(quantityInput.value);

      return {
        name: checkbox.value,
        quantity,
        price: Number(checkbox.dataset.price),
        subtotal: Number(checkbox.dataset.price) * quantity
      };
    });
  }

  function updateTotal() {
    const total = getSelectedItems().reduce((sum, item) => sum + item.subtotal, 0);
    orderTotal.textContent = currency.format(total);
  }

  orderForm.querySelectorAll(".order-item").forEach((item) => {
    const checkbox = item.querySelector('input[name="items"]');
    const quantityInput = item.querySelector("[data-quantity]");
    quantityInput.required = true;

    checkbox.addEventListener("change", () => {
      quantityInput.disabled = !checkbox.checked;
      orderError.hidden = true;
      updateTotal();
    });

    quantityInput.addEventListener("input", updateTotal);
  });

  orderForm.addEventListener("input", () => {
    orderResult.hidden = true;
  });

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const items = getSelectedItems();

    if (items.length === 0) {
      orderError.hidden = false;
      orderForm.querySelector('input[name="items"]').focus();
      return;
    }

    const itemList = document.createElement("ul");
    items.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = `${item.name} × ${item.quantity} — ${currency.format(item.subtotal)}`;
      itemList.append(listItem);
    });

    const details = document.createElement("dl");
    const values = [
      ["Nama", orderForm.elements.customerName.value.trim()],
      ["Titik antar", orderForm.elements.deliveryPoint.value.trim()],
      ["Saus", orderForm.elements.sauce.value],
      ["Catatan", orderForm.elements.notes.value.trim() || "—"],
      ["Total", currency.format(items.reduce((sum, item) => sum + item.subtotal, 0))]
    ];

    values.forEach(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      details.append(term, description);
    });

    orderSummary.replaceChildren();
    orderSummary.append(itemList, details);
    orderError.hidden = true;
    orderResult.hidden = false;
    orderResult.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
