const sessionRepo = require('./session.repository')
const { FLOW_STEPS } = require('../../constants/flowSteps')
const { PAYMENT_METHODS } = require('../../constants/paymentMethods')
const messages = require('../../constants/messages')
const { MenuItem } = require('../menu/menu.schema')
const Customer = require('../customer/customer.schema')
const orderService = require('../order/order.service')
const { isValidPhone, normalizePhone } = require('../../utils/phoneUtils')
const logger = require('../../utils/logger')
const { AppError } = require('../../utils/errors')

const KEYWORDS = {
  MENU: /^(menu|order)$/i,
  ADD: /^add$/i,
  DONE: /^done$/i,
  CONFIRM: /^confirm$/i,
  CANCEL: /^cancel$/i,
  NONE: /^none$/i,
  MODIFY: /^(modify|change order)$/i
}

/**
 * Create an empty session
 */
function createEmptySession() {
  return {
    step: FLOW_STEPS.IDLE,
    cart: [],
    pendingItem: null,
    customerInfo: {
      address: null,
      contactPhone: null,
      specialInstructions: null,
      paymentMethod: null
    },
    startedAt: new Date().toISOString()
  }
}

/**
 * Main entry point: route an inbound message through the order flow.
 *
 * @param {{ tenantId, tenant, waId, customerName, messageText }} params
 * @returns {Promise<{ reply: string }>}
 */
async function handleMessage({ tenantId, tenant, waId, customerName, messageText }) {
  try {
    let session = await sessionRepo.getSession(tenantId, waId)
    const text = messageText?.trim() ?? ''

    // CANCEL is always available
    if (KEYWORDS.CANCEL.test(text) && session) {
      await sessionRepo.deleteSession(tenantId, waId)
      return { reply: messages.orderCancelled() }
    }

    // MODIFY: reload existing order into cart
    if (KEYWORDS.MODIFY.test(text)) {
      return await handleModify(tenantId, tenant, waId, session)
    }

    if (!session) {
      return await handleIdle(tenantId, tenant, waId, customerName)
    }

    const step = session.step

    if (step === FLOW_STEPS.GREETING) {
      if (KEYWORDS.MENU.test(text)) {
        return await handleShowMenu(tenantId, tenant, waId, session)
      }
      return { reply: messages.greeting(customerName, tenant.businessName) }
    }

    if (step === FLOW_STEPS.MENU) {
      return await handleItemSelection(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.ITEM_SELECTED) {
      return await handleQuantity(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.ADD_MORE) {
      if (KEYWORDS.ADD.test(text)) {
        return await handleShowMenu(tenantId, tenant, waId, session)
      }
      if (KEYWORDS.DONE.test(text)) {
        if (session.cart.length === 0) {
          return { reply: messages.cartEmpty() }
        }
        session.step = FLOW_STEPS.ADDRESS
        await sessionRepo.setSession(tenantId, waId, session)
        return { reply: messages.addressPrompt() }
      }
      return { reply: `Reply *ADD* to add more items or *DONE* to checkout.` }
    }

    if (step === FLOW_STEPS.ADDRESS) {
      return await handleAddress(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.CONTACT_PHONE) {
      return await handleContactPhone(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.SPECIAL_INSTRUCTIONS) {
      return await handleSpecialInstructions(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.PAYMENT_METHOD) {
      return await handlePaymentMethod(tenantId, tenant, waId, session, text)
    }

    if (step === FLOW_STEPS.CONFIRM) {
      if (KEYWORDS.CONFIRM.test(text)) {
        return await handleConfirmOrder(tenantId, tenant, waId, session, customerName)
      }
      // Re-show summary
      return { reply: buildOrderSummary(session, tenant) }
    }

    // Already confirmed — handle any message
    return { reply: messages.unknownCommand() }
  } catch (error) {
    logger.error('handleMessage failed', { tenantId, waId, error: error.message, stack: error.stack })
    throw new AppError('FLOW_ERROR', 'Failed to process message', 500)
  }
}

// ─── Step Handlers ───────────────────────────────────────────────────────────

async function handleIdle(tenantId, tenant, waId, customerName) {
  await upsertCustomer(tenantId, waId, customerName)

  const session = createEmptySession()
  session.step = FLOW_STEPS.GREETING
  await sessionRepo.setSession(tenantId, waId, session)

  const greeting = tenant.settings?.businessGreeting
    || messages.greeting(customerName, tenant.businessName)

  return { reply: greeting }
}

async function handleShowMenu(tenantId, tenant, waId, session) {
  const items = await MenuItem.find({ tenantId, available: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean()

  if (!items.length) {
    return { reply: `Sorry, our menu is currently unavailable. Please try again later.` }
  }

  session.step = FLOW_STEPS.MENU
  session._menuItems = items.map((i, idx) => ({
    index: idx + 1,
    menuItemId: String(i._id),
    name: i.name,
    price: i.price,
    available: i.available,
    categoryId: i.categoryId ? String(i.categoryId) : null
  }))
  await sessionRepo.setSession(tenantId, waId, session)

  const menuText = buildMenuText(items, tenant)
  return { reply: menuText }
}

async function handleItemSelection(tenantId, tenant, waId, session, text) {
  const menuItems = session._menuItems ?? []

  // Try matching by number
  const num = parseInt(text, 10)
  let selected = null

  if (!isNaN(num) && num >= 1 && num <= menuItems.length) {
    selected = menuItems[num - 1]
  } else {
    // Fuzzy name match
    selected = menuItems.find((i) =>
      i.name.toLowerCase().includes(text.toLowerCase())
    )
  }

  if (!selected) {
    return { reply: messages.invalidItem() }
  }

  if (!selected.available) {
    return { reply: messages.itemUnavailable(selected.name) }
  }

  session.pendingItem = { menuItemId: selected.menuItemId, name: selected.name, price: selected.price }
  session.step = FLOW_STEPS.ITEM_SELECTED
  await sessionRepo.setSession(tenantId, waId, session)

  return { reply: messages.itemSelectedPrompt(selected.name, selected.price) }
}

async function handleQuantity(tenantId, tenant, waId, session, text) {
  const qty = parseInt(text, 10)
  if (isNaN(qty) || qty < 1 || qty > 99) {
    return { reply: messages.invalidQuantity() }
  }

  const item = session.pendingItem
  const existing = session.cart.find((c) => c.menuItemId === item.menuItemId)

  if (existing) {
    existing.quantity += qty
  } else {
    session.cart.push({ ...item, quantity: qty })
  }

  session.pendingItem = null
  session.step = FLOW_STEPS.ADD_MORE
  await sessionRepo.setSession(tenantId, waId, session)

  const subtotal = item.price * qty
  return { reply: messages.itemAdded(qty, item.name, subtotal) }
}

async function handleAddress(tenantId, tenant, waId, session, text) {
  if (!text || text.length < 5) {
    return { reply: messages.addressPrompt() }
  }

  session.customerInfo.address = text
  session.step = FLOW_STEPS.CONTACT_PHONE
  await sessionRepo.setSession(tenantId, waId, session)

  return { reply: messages.contactPhonePrompt() }
}

async function handleContactPhone(tenantId, tenant, waId, session, text) {
  if (!isValidPhone(text)) {
    return { reply: messages.invalidPhone() }
  }

  session.customerInfo.contactPhone = normalizePhone(text)
  session.step = FLOW_STEPS.SPECIAL_INSTRUCTIONS
  await sessionRepo.setSession(tenantId, waId, session)

  return { reply: messages.specialInstructionsPrompt() }
}

async function handleSpecialInstructions(tenantId, tenant, waId, session, text) {
  session.customerInfo.specialInstructions = KEYWORDS.NONE.test(text) ? '' : text
  const paymentMethods = tenant.settings?.paymentMethods ?? ['COD']

  if (paymentMethods.length === 1) {
    session.customerInfo.paymentMethod = paymentMethods[0]
    session.step = FLOW_STEPS.CONFIRM
    await sessionRepo.setSession(tenantId, waId, session)
    return { reply: buildOrderSummary(session, tenant) }
  }

  session.step = FLOW_STEPS.PAYMENT_METHOD
  await sessionRepo.setSession(tenantId, waId, session)
  return { reply: messages.paymentMethodPrompt() }
}

async function handlePaymentMethod(tenantId, tenant, waId, session, text) {
  const paymentMethods = tenant.settings?.paymentMethods ?? ['COD']
  let method = null

  if (/^(1|upi)$/i.test(text) && paymentMethods.includes(PAYMENT_METHODS.UPI)) {
    method = PAYMENT_METHODS.UPI
  } else if (/^(2|cod|cash)$/i.test(text) && paymentMethods.includes(PAYMENT_METHODS.COD)) {
    method = PAYMENT_METHODS.COD
  }

  if (!method) {
    return { reply: messages.invalidPayment() }
  }

  session.customerInfo.paymentMethod = method
  session.step = FLOW_STEPS.CONFIRM
  await sessionRepo.setSession(tenantId, waId, session)

  return { reply: buildOrderSummary(session, tenant) }
}

async function handleConfirmOrder(tenantId, tenant, waId, session, customerName) {
  const { subtotal, deliveryFee, gstAmount, total } = computeTotals(session, tenant)

  const orderData = {
    waId,
    items: session.cart,
    subtotal,
    deliveryFee,
    gstAmount,
    total,
    paymentMethod: session.customerInfo.paymentMethod,
    deliveryAddress: session.customerInfo.address,
    contactPhone: session.customerInfo.contactPhone,
    specialInstructions: session.customerInfo.specialInstructions ?? ''
  }

  const order = await orderService.createOrder(tenantId, orderData, customerName)
  await sessionRepo.deleteSession(tenantId, waId)

  const confirmMsg = tenant.settings?.orderConfirmationMessage
    || messages.orderConfirmed(order.orderId)

  return { reply: confirmMsg, orderId: order.orderId }
}

async function handleModify(tenantId, tenant, waId, session) {
  if (!session) {
    return { reply: messages.unknownCommand() }
  }

  const Order = require('../order/order.schema')
  const order = await Order.findOne({ tenantId, waId, status: 'PENDING' })
    .sort({ createdAt: -1 })
    .lean()

  if (!order) {
    return { reply: messages.orderAlreadyProcessing() }
  }

  session.cart = order.items.map((i) => ({
    menuItemId: String(i.menuItemId),
    name: i.name,
    price: i.price,
    quantity: i.quantity
  }))
  session.step = FLOW_STEPS.ADD_MORE
  await sessionRepo.setSession(tenantId, waId, session)

  return { reply: messages.modifyOrderLoaded(session.cart.length) }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildMenuText(items, tenant) {
  const displayMode = tenant.settings?.menuDisplayMode ?? 'FLAT'
  let text = messages.menuHeader(tenant.businessName) + '\n'

  if (displayMode === 'FLAT') {
    items.forEach((item, idx) => {
      text += `\n${messages.menuItemLine(idx + 1, item.name, item.price)}`
    })
  } else {
    // Categorized
    const grouped = {}
    items.forEach((item, idx) => {
      const key = item.categoryId ? String(item.categoryId) : 'uncategorized'
      if (!grouped[key]) grouped[key] = { name: item.categoryName ?? 'Other', items: [] }
      grouped[key].items.push({ ...item, idx: idx + 1 })
    })

    for (const group of Object.values(grouped)) {
      text += `\n${messages.menuCategoryHeader(group.name)}`
      group.items.forEach((item) => {
        text += `\n${messages.menuItemLine(item.idx, item.name, item.price)}`
      })
    }
  }

  text += '\n\nReply with an item number to order.'
  return text
}

function computeTotals(session, tenant) {
  const settings = tenant.settings ?? {}
  const subtotal = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  let deliveryFee = settings.deliveryFee ?? 0
  if (settings.freeDeliveryAbove && subtotal >= settings.freeDeliveryAbove) {
    deliveryFee = 0
  }

  const gstAmount = settings.gstEnabled && settings.gstPercent > 0
    ? Math.round((subtotal * settings.gstPercent) / 100 * 100) / 100
    : 0

  const total = subtotal + deliveryFee + gstAmount
  return { subtotal, deliveryFee, gstAmount, total }
}

function buildOrderSummary(session, tenant) {
  const { subtotal, deliveryFee, gstAmount, total } = computeTotals(session, tenant)
  return messages.orderSummary({
    items: session.cart,
    subtotal,
    deliveryFee,
    gstAmount,
    total,
    address: session.customerInfo.address,
    phone: session.customerInfo.contactPhone,
    paymentMethod: session.customerInfo.paymentMethod,
    instructions: session.customerInfo.specialInstructions,
    gstEnabled: tenant.settings?.gstEnabled
  })
}

async function upsertCustomer(tenantId, waId, customerName) {
  try {
    await Customer.findOneAndUpdate(
      { tenantId, waId },
      { $setOnInsert: { name: customerName, phone: waId } },
      { upsert: true, new: true }
    )
  } catch (error) {
    logger.warn('upsertCustomer failed (non-fatal)', { tenantId, waId, error: error.message })
  }
}

module.exports = { handleMessage }
