// Photolokal Booking Form Client Logic

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('photolokalBookingForm');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const dateInput = document.getElementById('preferredDate');
  const timeInput = document.getElementById('preferredTime');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');

  // Preview elements
  const previewName = document.getElementById('previewName');
  const previewDateTime = document.getElementById('previewDateTime');
  const previewEmail = document.getElementById('previewEmail');
  const previewPhone = document.getElementById('previewPhone');

  // Modal elements
  const modalOverlay = document.getElementById('confirmationModal');
  const modalRefCode = document.getElementById('modalRefCode');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  // Set min date to today
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const minDateStr = `${year}-${month}-${day}`;
  dateInput.setAttribute('min', minDateStr);

  // Set default date to tomorrow
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tYear = tomorrow.getFullYear();
  const tMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const tDay = String(tomorrow.getDate()).padStart(2, '0');
  dateInput.value = `${tYear}-${tMonth}-${tDay}`;

  // Real-time Preview Updater
  function updatePreview() {
    // Name
    const nameVal = fullNameInput.value.trim();
    previewName.textContent = nameVal ? nameVal : 'Enter your name...';

    // Email & Phone
    previewEmail.textContent = emailInput.value.trim() || 'geloserrano526@gmail.com';
    previewPhone.textContent = phoneInput.value.trim() || '+63 9605895423';

    // Date & Time
    if (dateInput.value && timeInput.value) {
      const dateObj = new Date(`${dateInput.value}T${timeInput.value}`);
      if (!isNaN(dateObj)) {
        const formattedDate = dateObj.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
        const formattedTime = dateObj.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
        previewDateTime.textContent = `${formattedDate} @ ${formattedTime}`;
      } else {
        previewDateTime.textContent = `${dateInput.value} ${timeInput.value}`;
      }
    } else {
      previewDateTime.textContent = 'Not selected';
    }
  }

  // Attach live listeners
  [fullNameInput, emailInput, phoneInput, dateInput, timeInput, messageInput].forEach(input => {
    input.addEventListener('input', updatePreview);
    input.addEventListener('change', updatePreview);
  });

  // Initial preview sync
  updatePreview();

  // Form Submit Handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const bookingData = {
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim() || 'geloserrano526@gmail.com',
      phone: phoneInput.value.trim() || '+63 9605895423',
      preferredDate: dateInput.value,
      preferredTime: timeInput.value,
      message: messageInput.value.trim(),
      timestamp: new Date().toISOString()
    };

    // UI Loading state
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="spinner" viewBox="0 0 50 50" style="width:20px;height:20px;animation:spin 1s linear infinite;">
        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="80" stroke-dashoffset="60"></circle>
      </svg>
      <span>Processing Reservation...</span>
    `;

    try {
      // 1. Submit to local Express backend API
      const backendPromise = fetch('/api/submit-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      }).catch(err => console.log('Local backend fallback:', err));

      // 2. Submit to FormSubmit.co for direct live email delivery to geloserrano526@gmail.com
      const formSubmitPromise = fetch('https://formsubmit.co/ajax/geloserrano526@gmail.com', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `📸 New Photolokal Booking: ${bookingData.fullName}`,
          "Client Name": bookingData.fullName,
          "Email Address": bookingData.email,
          "Phone Number": bookingData.phone,
          "Preferred Date": bookingData.preferredDate,
          "Preferred Time": bookingData.preferredTime,
          "Special Message": bookingData.message || "None",
          "SMS Alert Target": "+63 9605895423"
        })
      }).catch(err => console.log('FormSubmit notice:', err));

      // Wait for submission response
      const [backendRes] = await Promise.all([backendPromise, formSubmitPromise]);
      let refCode = 'PL-' + Math.floor(100000 + Math.random() * 900000);

      if (backendRes && backendRes.ok) {
        const resData = await backendRes.json();
        if (resData.bookingId) {
          refCode = resData.bookingId;
        }
      }

      // Show confirmation modal
      modalRefCode.textContent = refCode;
      modalOverlay.classList.add('active');

    } catch (err) {
      console.error('Submission error:', err);
      modalRefCode.textContent = 'PL-' + Math.floor(100000 + Math.random() * 900000);
      modalOverlay.classList.add('active');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });

  // Modal Close
  modalCloseBtn.addEventListener('click', () => {
    modalOverlay.classList.remove('active');
  });

  // Close modal when clicking background overlay
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('active');
    }
  });
});

// Inline keyframe for CSS spinner
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;
document.head.appendChild(styleSheet);
