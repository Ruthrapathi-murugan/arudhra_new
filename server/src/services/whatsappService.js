import twilio from "twilio";

function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    return null;
  }

  return twilio(accountSid, authToken);
}

/**
 * Format phone number to standard international format (defaults to +91 India if missing country code)
 */
function formatPhoneNumber(phone) {
  if (!phone) return "";
  let cleaned = String(phone).replace(/\D/g, "");
  if (cleaned.length === 10) {
    cleaned = "91" + cleaned; // Default to India (+91)
  }
  return "+" + cleaned;
}

/**
 * Send WhatsApp Notification to customer or admin
 */
export async function sendWhatsAppNotification({ phone, message, isAdmin = false }) {
  const formattedPhone = formatPhoneNumber(phone || process.env.ADMIN_WHATSAPP_NUMBER || "+918148539529");
  const client = getTwilioClient();
  const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886";

  const waLink = `https://wa.me/${formattedPhone.replace("+", "")}?text=${encodeURIComponent(message)}`;

  if (!client) {
    console.log(`[WHATSAPP NOTIFICATION DEMO] (${isAdmin ? "Admin" : "Customer"} ${formattedPhone}):\n"${message}"`);
    console.log(`[WHATSAPP MANUAL LINK]: ${waLink}`);
    return { success: true, demo: true, link: waLink };
  }

  try {
    const to = formattedPhone.startsWith("whatsapp:") ? formattedPhone : `whatsapp:${formattedPhone}`;
    const response = await client.messages.create({
      body: message,
      from: fromNumber.startsWith("whatsapp:") ? fromNumber : `whatsapp:${fromNumber}`,
      to
    });

    console.log(`[WHATSAPP SENT] Message SID: ${response.sid} to ${formattedPhone}`);
    return { success: true, sid: response.sid, link: waLink };
  } catch (error) {
    console.error(`[WHATSAPP ERROR] Failed to send WhatsApp to ${formattedPhone}:`, error.message);
    return { success: false, error: error.message, link: waLink };
  }
}

/**
 * Construct order confirmation text for WhatsApp
 */
export function buildOrderWhatsAppText(order, user, isAdmin = false) {
  const orderId = order._id.toString().slice(-6).toUpperCase();
  const itemsSummary = order.items.map((i) => `${i.name} (x${i.quantity})`).join(", ");

  if (isAdmin) {
    return `🛍️ *NEW ORDER ALERT - Aarudhra Smart Store*\n\nOrder ID: #${orderId}\nCustomer: ${user?.name || "Customer"} (${user?.phone || "N/A"})\nTotal Amount: ₹${order.totalPrice}\nPayment: ${order.paymentMethod} (${order.paymentStatus})\nItems: ${itemsSummary}\n\nPlease check Admin Panel to process this order.`;
  }

  return `🎉 *Aarudhra Smart Store - Order Confirmed!*\n\nDear ${user?.name || "Customer"},\nYour order *#${orderId}* for *₹${order.totalPrice}* has been successfully placed!\n\n📦 *Items:* ${itemsSummary}\n💳 *Payment:* ${order.paymentMethod}\n🚚 *Status:* ${order.status}\n\nThank you for shopping with us!`;
}

/**
 * Construct status update text for WhatsApp
 */
export function buildStatusUpdateWhatsAppText(order, user) {
  const orderId = order._id.toString().slice(-6).toUpperCase();
  return `🚚 *Aarudhra Smart Store - Order Update*\n\nDear ${user?.name || "Customer"},\nYour order *#${orderId}* status has been updated to: *${order.status}*.\n\nThank you for choosing Aarudhra Smart Store!`;
}
