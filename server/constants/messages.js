const { PAYMENT_LABELS } = require('./paymentMethods')

/**
 * All bot reply template functions — never hardcode text in service files.
 * All currency amounts assumed in INR (₹).
 */

const messages = {
  greeting: (customerName, businessName) =>
    `Hi ${customerName}! 👋 Welcome to *${businessName}*.\n\nReply *MENU* to browse our menu or *ORDER* to start ordering.`,

  returningCustomer: (customerName, businessName) =>
    `Welcome back, ${customerName}! 👋 Great to see you at *${businessName}*.\n\nReply *MENU* to see our menu or *ORDER* to place an order.`,

  menuHeader: (businessName) =>
    `🍽️ *${businessName} Menu*\n\nPlease select an item by replying with the item number:`,

  menuItemLine: (index, name, price) =>
    `${index}. ${name} — ₹${price}`,

  menuCategoryHeader: (categoryName) =>
    `\n📂 *${categoryName}*`,

  itemSelectedPrompt: (name, price) =>
    `You selected *${name}* — ₹${price}\n\nHow many would you like? (Reply with a number, e.g. 1, 2)`,

  invalidItem: () =>
    `❌ Please send a valid item number from the menu.\n\nReply *MENU* to see the list again.`,

  itemUnavailable: (name) =>
    `Sorry, *${name}* is currently unavailable. Please choose another item.\n\nReply *MENU* to see the menu.`,

  invalidQuantity: () =>
    `❌ Please reply with a valid number (e.g. 1, 2, 3).`,

  itemAdded: (qty, name, subtotal) =>
    `✅ Added *${qty}x ${name}* (₹${subtotal})\n\nReply *ADD* to add more items or *DONE* to proceed to checkout.`,

  cartEmpty: () =>
    `🛒 Your cart is empty. Reply *MENU* to browse our items.`,

  addressPrompt: () =>
    `📍 Please share your complete *delivery address*:`,

  contactPhonePrompt: () =>
    `📞 What's your *contact number* for delivery?`,

  invalidPhone: () =>
    `❌ Please send a valid phone number (e.g. 9876543210).`,

  specialInstructionsPrompt: () =>
    `📝 Any special instructions? (Reply *NONE* to skip)`,

  paymentMethodPrompt: () =>
    `💳 How would you like to pay?\n\n1. UPI\n2. Cash on Delivery`,

  invalidPayment: () =>
    `❌ Please reply *1* for UPI or *2* for Cash on Delivery.`,

  orderSummary: ({ items, subtotal, deliveryFee, gstAmount, total, address, phone, paymentMethod, instructions, gstEnabled }) => {
    const itemLines = items.map((i) => `  • ${i.quantity}x ${i.name} — ₹${i.price * i.quantity}`).join('\n')
    const gstLine = gstEnabled && gstAmount > 0 ? `GST      : ₹${gstAmount}\n` : ''
    const instrLine = instructions && instructions !== 'NONE' ? `📝 ${instructions}\n` : ''
    return `📋 *Order Summary*\n\n${itemLines}\n\n─────────────\nSubtotal : ₹${subtotal}\nDelivery : ₹${deliveryFee}\n${gstLine}*Total   : ₹${total}*\n─────────────\n\n📍 ${address}\n📞 ${phone}\n💳 ${PAYMENT_LABELS[paymentMethod] ?? paymentMethod}\n${instrLine}\nReply *CONFIRM* to place your order or *CANCEL* to start over.`
  },

  orderConfirmed: (orderId) =>
    `✅ Order *${orderId}* placed successfully!\n\nWe've received your order and will confirm it shortly. Thank you! 🙏`,

  orderCancelled: () =>
    `❌ Order cancelled.\n\nReply *MENU* to start a new order anytime.`,

  statusUpdate: (orderId, statusLabel) =>
    `📦 Update for Order *${orderId}*:\n\n${statusLabel}\n\nThank you for ordering with us! 🙏`,

  orderCancelledByAdmin: (orderId, reason) =>
    `We're sorry, your order *${orderId}* has been cancelled.\n${reason ? `Reason: ${reason}` : ''}\n\nPlease contact us if you have any questions.`,

  adminNewOrder: (orderId, customerName, phone, total, address, items) => {
    const itemLines = items.map((i) => `  • ${i.quantity}x ${i.name} — ₹${i.price * i.quantity}`).join('\n')
    return `🛎️ *New Order Alert*\n\n*Order:* ${orderId}\n*Customer:* ${customerName}\n*Phone:* ${phone}\n\n${itemLines}\n\n*Total:* ₹${total}\n*Address:* ${address}`
  },

  orderAlreadyProcessing: () =>
    `Your order is already being processed and cannot be modified. Please contact us for assistance.`,

  modifyOrderLoaded: (itemCount) =>
    `Your current cart (${itemCount} item${itemCount !== 1 ? 's' : ''}) has been reloaded.\n\nReply *ADD* to add more items, *DONE* to reconfirm, or *CANCEL* to cancel the order.`,

  unknownCommand: () =>
    `I didn't understand that. Reply *MENU* to see our menu or *ORDER* to place a new order.`
}

module.exports = messages
