import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.EMAIL_HOST || "smtp.gmail.com";
  const port = Number(process.env.EMAIL_PORT) || 587;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
}

/**
 * Send order notification email to customer or admin
 */
export async function sendOrderEmail({ order, user, recipientEmail, recipientName, isAdmin = false, customTitle }) {
  const transporter = getTransporter();
  const storeName = "Aarudhra Smart Store";
  const subjectTitle = customTitle || (isAdmin ? `[New Order Alert] Order #${order._id.toString().slice(-6).toUpperCase()}` : `Order Confirmation - #${order._id.toString().slice(-6).toUpperCase()}`);

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">
          <strong>${item.name}</strong>
        </td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price * item.quantity}</td>
      </tr>`
    )
    .join("");

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #6366f1; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">${storeName}</h1>
        <p style="margin: 5px 0 0; font-size: 14px;">${isAdmin ? "Admin Order Notification" : "Thank you for your order!"}</p>
      </div>

      <div style="padding: 24px; color: #333;">
        <p>Hello <strong>${recipientName || "Customer"}</strong>,</p>
        <p>${isAdmin ? `A new order has been placed by <strong>${user?.name}</strong> (${user?.email || ""}, ${user?.phone || ""}).` : `Your order <strong>#${order._id.toString().slice(-6).toUpperCase()}</strong> has been successfully placed.`}</p>

        <div style="background-color: #f9fafb; padding: 16px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #4f46e5;">Order Details</h3>
          <p style="margin: 4px 0;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin: 4px 0;"><strong>Payment Method:</strong> ${order.paymentMethod}</p>
          <p style="margin: 4px 0;"><strong>Payment Status:</strong> ${order.paymentStatus}</p>
          <p style="margin: 4px 0;"><strong>Order Status:</strong> ${order.status}</p>
        </div>

        <h3 style="color: #4f46e5;">Items Ordered</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Price</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="text-align: right; margin-bottom: 20px; font-size: 16px;">
          <p style="margin: 4px 0;">Items Subtotal: ₹${order.itemsPrice}</p>
          <p style="margin: 4px 0;">GST Tax (18%): ₹${order.taxPrice}</p>
          <p style="margin: 4px 0;">Delivery Fee: ₹${order.shippingPrice}</p>
          <h3 style="margin: 8px 0; color: #6366f1;">Total Amount: ₹${order.totalPrice}</h3>
        </div>

        ${order.shippingAddress ? `
        <div style="background-color: #f9fafb; padding: 16px; border-radius: 6px;">
          <h4 style="margin: 0 0 8px;">Delivery Address:</h4>
          <p style="margin: 2px 0;">${order.shippingAddress.street || ""}</p>
          <p style="margin: 2px 0;">${order.shippingAddress.city || ""}, ${order.shippingAddress.state || ""} - ${order.shippingAddress.zipCode || ""}</p>
          <p style="margin: 2px 0;">Phone: ${order.shippingAddress.phone || user?.phone || "N/A"}</p>
        </div>` : ""}
      </div>

      <div style="background-color: #f3f4f6; padding: 12px; text-align: center; font-size: 12px; color: #666;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Aarudhra Smart Store. All rights reserved.</p>
      </div>
    </div>
  `;

  if (!transporter) {
    console.log(`[EMAIL NOTIFICATION DEMO] Subject: "${subjectTitle}" -> Sent to ${recipientEmail}`);
    return { success: true, demo: true };
  }

  try {
    const from = process.env.EMAIL_FROM || `"Aarudhra Smart Store" <${process.env.EMAIL_USER}>`;
    await transporter.sendMail({
      from,
      to: recipientEmail,
      subject: subjectTitle,
      html: emailHtml
    });
    console.log(`[EMAIL NOTIFICATION SENT] Sent to ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send email to ${recipientEmail}:`, error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send OTP verification email
 */
export async function sendOtpEmail({ recipientEmail, otp }) {
  const transporter = getTransporter();
  const subjectTitle = `[Aarudhra Smart Store] Account Verification Code`;

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #030008; border-bottom: 3px solid #00f2fe; color: white; padding: 24px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">Aarudhra Smart Store</h1>
        <p style="margin: 5px 0 0; font-size: 14px; color: #cbd5e1;">Verify your email address</p>
      </div>

      <div style="padding: 24px; color: #333; line-height: 1.6;">
        <p>Hello,</p>
        <p>Thank you for choosing <strong>Aarudhra Smart Store</strong>. Please use the following 6-digit One-Time Password (OTP) to complete your account registration. This code is valid for <strong>5 minutes</strong>.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <span style="display: inline-block; font-size: 32px; font-weight: 800; color: #00f2fe; background: #030008; border: 1px solid rgba(0, 242, 254, 0.25); padding: 12px 30px; letter-spacing: 8px; border-radius: 8px; font-family: monospace;">${otp}</span>
        </div>
        
        <p style="font-size: 13px; color: #666; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;">If you did not request this code, you can safely ignore this email.</p>
      </div>

      <div style="background-color: #f3f4f6; padding: 12px; text-align: center; font-size: 12px; color: #666;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Aarudhra Smart Store. All rights reserved.</p>
      </div>
    </div>
  `;

  if (!transporter) {
    console.log(`[EMAIL OTP DEMO] Subject: "${subjectTitle}" -> Sent to ${recipientEmail}. OTP Code is: ${otp}`);
    return { success: true, demo: true };
  }

  try {
    const from = process.env.EMAIL_FROM || `"Aarudhra Smart Store" <${process.env.EMAIL_USER}>`;
    await transporter.sendMail({
      from,
      to: recipientEmail,
      subject: subjectTitle,
      html: emailHtml
    });
    console.log(`[EMAIL OTP SENT] Sent to ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`[EMAIL OTP ERROR] Failed to send OTP to ${recipientEmail}:`, error.message);
    return { success: false, error: error.message };
  }
}
