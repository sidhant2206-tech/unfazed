const PDFDocument = require('pdfkit');

module.exports = (payment, res) => {
  const gst = Number(process.env.GST_PERCENT || 0); // price includes GST
  const taxable = payment.amount / (1 + gst / 100);
  const half = (payment.amount - taxable) / 2;
  const money = (n) => `Rs. ${n.toFixed(2)}`;
  const date = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${payment._id}.pdf"`);
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);
  doc.fontSize(20).text('Tax Invoice (Test)').moveDown();
  doc.fontSize(12)
    .text(`Invoice no: INV-${payment._id}`)
    .text(`Date: ${date(payment.updatedAt)}`)
    .text(`Therapist: ${payment.therapistId.name}`)
    .text(`Client: ${payment.clientId.name} (${payment.clientId.email})`)
    .text(`Session: ${payment.sessionId ? date(payment.sessionId.start) : '-'}`)
    .text(`Payment ID: ${payment.gateway_transaction_id}`).moveDown()
    .text(`Taxable value: ${money(taxable)}`)
    .text(`CGST (${gst / 2}%): ${money(half)}`)
    .text(`SGST (${gst / 2}%): ${money(half)}`).moveDown()
    .fontSize(14).text(`Total paid: ${money(payment.amount)}`);
  doc.end();
};