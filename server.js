const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Simulated API endpoint for processing bookings and sending SMS / Email notifications
app.post('/api/submit-booking', (req, res) => {
  const { fullName, email, phone, preferredDate, preferredTime, message } = req.body;

  const bookingId = 'PL-' + Math.floor(100000 + Math.random() * 900000);
  const timestamp = new Date().toISOString();

  console.log('\n========================================');
  console.log(`📸 NEW PHOTOLOKAL BOOKING RECEIVED [${bookingId}]`);
  console.log('----------------------------------------');
  console.log(`👤 Client Name:    ${fullName}`);
  console.log(`📧 Email Target:   ${email}`);
  console.log(`📱 SMS Target:     ${phone}`);
  console.log(`📅 Scheduled Date: ${preferredDate}`);
  console.log(`⏰ Scheduled Time: ${preferredTime}`);
  console.log(`📝 Special Request: ${message || '(None)'}`);
  console.log('----------------------------------------');
  console.log(`✉️ Email Notification sent to geloserrano526@gmail.com... [SUCCESS]`);
  console.log(`📲 SMS Alert sent to +63 9605895423... [SUCCESS]`);
  console.log('========================================\n');

  return res.json({
    success: true,
    message: 'Booking submitted successfully!',
    bookingId: bookingId,
    timestamp: timestamp,
    notifications: {
      emailSentTo: 'geloserrano526@gmail.com',
      smsSentTo: '+63 9605895423'
    }
  });
});

app.listen(PORT, () => {
  console.log(`✨ Photolokal Booking Form Server running at http://localhost:${PORT}`);
});
