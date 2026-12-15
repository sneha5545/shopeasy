import nodemailer from 'nodemailer';

export const sendOrderConfirmationEmail = async (order, user) => {
  // Skip cleanly if email credentials are not configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email skipped: EMAIL_USER or EMAIL_PASS missing in .env');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const itemsRows = order.orderItems
    .map(
      (item) => `
      <tr>
        <td style="padding:8px; border-bottom:1px solid #eee;">${item.name}</td>
        <td style="padding:8px; border-bottom:1px solid #eee; text-align:center;">${item.quantity}</td>
        <td style="padding:8px; border-bottom:1px solid #eee; text-align:right;">₹${(
          item.price * item.quantity
        ).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e4e4e7; border-radius: 10px; overflow: hidden;">
      <div style="background: #18181b; color: #fff; padding: 20px;">
        <h2 style="margin: 0;">Shop<span style="color: #f472b6;">Easy</span> Order Confirmation</h2>
      </div>
      <div style="padding: 20px; color: #27272a;">
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>Thank you for shopping with ShopEasy! Your order <strong>#${order._id
          .toString()
          .slice(-8)
          .toUpperCase()}</strong> has been placed.</p>

        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background: #f4f4f5;">
              <th style="padding:8px; text-align:left;">Item</th>
              <th style="padding:8px; text-align:center;">Qty</th>
              <th style="padding:8px; text-align:right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <p style="text-align: right; font-size: 16px;">
          <strong>Grand Total: ₹${order.totalPrice.toLocaleString('en-IN')}</strong>
        </p>

        <p style="font-size: 13px; color: #52525b;">
          <strong>Delivering to:</strong> ${order.shippingAddress.fullName}, ${order.shippingAddress.addressLine}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.postalCode}
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"ShopEasy Store" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `ShopEasy Order Confirmed (#${order._id.toString().slice(-8).toUpperCase()})`,
    html,
  });
};