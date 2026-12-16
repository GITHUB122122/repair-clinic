/* ==========================================================================
   Repair Clinic | Booking modal (frontend only)

   DEMO MODE: this script validates the form in the browser and then shows a
   notice that NOTHING was sent. It never transmits, logs or stores any
   personal data (no fetch, no localStorage, no cookies).

   BACKEND INTEGRATION (Laravel), see README.md:
   - Set the <form> action to route('booking.store') and add @csrf.
   - Replace handleValidSubmit() with a real submission (fetch POST with the
     X-CSRF-TOKEN header, or a normal form post) and render the server's
     response. Server-side validation must mirror the rules below.
   - Field names: appliance, name, postcode, phone, email, description, consent
   ========================================================================== */
(function () {
  'use strict';

  var modalEl = document.getElementById('bookingModal');
  var form = document.querySelector('[data-booking-form]');
  var result = document.querySelector('[data-booking-result]');
  if (!modalEl || !form) return;

  var fields = {
    appliance: form.elements.appliance,
    name: form.elements.name,
    postcode: form.elements.postcode,
    phone: form.elements.phone,
    email: form.elements.email,
    description: form.elements.description,
    consent: form.elements.consent
  };
  var counter = document.getElementById('bk-description-count');
  var submitted = false;

  /* Validation rules (messages in Dutch) -------------------------------- */
  var normalisePhone = function (value) { return value.replace(/[\s.\-\/()]/g, ''); };

  var rules = {
    appliance: function (v) { return v ? '' : 'Kies het toestel dat hersteld moet worden.'; },
    name: function (v) {
      v = v.trim();
      if (!v) return 'Vul uw naam in.';
      if (v.length < 2) return 'Uw naam is te kort.';
      return '';
    },
    postcode: function (v) {
      v = v.trim();
      if (!v) return 'Vul uw postcode in.';
      // Belgian postcodes: 4 digits, 1000 to 9999
      if (!/^[1-9]\d{3}$/.test(v)) return 'Vul een geldige Belgische postcode in (4 cijfers, bv. 2000).';
      return '';
    },
    phone: function (v) {
      var n = normalisePhone(v.trim());
      if (!n) return 'Vul uw telefoonnummer in.';
      // Belgian landline or mobile: 0xx / +32 / 0032 followed by 8 or 9 digits
      if (!/^(?:\+32|0032|0)[1-9]\d{7,8}$/.test(n)) return 'Vul een geldig Belgisch telefoonnummer in, bv. 0493 12 34 56.';
      return '';
    },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Vul uw mailadres in.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Vul een geldig mailadres in, bijvoorbeeld naam@voorbeeld.be.';
      return '';
    },
    description: function (v) {
      v = v.trim();
      if (!v) return 'Beschrijf kort het probleem.';
      if (v.length < 10) return 'Geef iets meer uitleg (minstens 10 tekens).';
      return '';
    },
    consent: function (_v, el) { return el.checked ? '' : 'Geef toestemming zodat wij u kunnen contacteren.'; }
  };

  function validateField(name) {
    var el = fields[name];
    var message = rules[name](el.value || '', el);
    var feedback = document.getElementById(el.id + '-error');
    el.classList.toggle('is-invalid', Boolean(message));
    el.setAttribute('aria-invalid', String(Boolean(message)));
    if (feedback) feedback.textContent = message;
    return !message;
  }

  function validateAll() {
    var firstInvalid = null;
    Object.keys(fields).forEach(function (name) {
      if (!validateField(name) && !firstInvalid) firstInvalid = fields[name];
    });
    return firstInvalid;
  }

  /* Live feedback: only after the first submit attempt or once a field was left */
  Object.keys(fields).forEach(function (name) {
    var el = fields[name];
    var touched = false;
    el.addEventListener('blur', function () {
      if (el.value || submitted) { touched = true; validateField(name); }
    });
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (touched || submitted) validateField(name);
    });
  });

  // Postcode: digits only
  fields.postcode.addEventListener('input', function () {
    var clean = fields.postcode.value.replace(/\D/g, '').slice(0, 4);
    if (clean !== fields.postcode.value) fields.postcode.value = clean;
  });

  // Character counter
  var updateCounter = function () {
    if (counter) counter.textContent = fields.description.value.length + ' / ' + fields.description.maxLength;
  };
  fields.description.addEventListener('input', updateCounter);

  // Share the chosen appliance with the selector tiles (main.js)
  var announceAppliance = function () {
    document.dispatchEvent(new CustomEvent('rc:appliance-change', { detail: { value: fields.appliance.value } }));
  };
  fields.appliance.addEventListener('change', announceAppliance);

  /* Submit ------------------------------------------------------------- */
  // DEMO: called with valid data. Intentionally does not send anything.
  function handleValidSubmit() {
    form.hidden = true;
    result.hidden = false;
    result.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    submitted = true;
    var firstInvalid = validateAll();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    handleValidSubmit();
  });

  /* Modal lifecycle ---------------------------------------------------- */
  function resetForm() {
    form.reset();
    submitted = false;
    Object.keys(fields).forEach(function (name) {
      var el = fields[name];
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
      var feedback = document.getElementById(el.id + '-error');
      if (feedback) feedback.textContent = '';
    });
    form.hidden = false;
    if (result) result.hidden = true;
    updateCounter();
  }

  modalEl.addEventListener('show.bs.modal', function (event) {
    // Close the mobile menu if the modal was opened from it.
    var offcanvasEl = document.getElementById('mobileNav');
    var offcanvas = offcanvasEl && window.bootstrap && window.bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (offcanvas) offcanvas.hide();

    // Preselect the appliance from the trigger (tile or service card).
    var trigger = event.relatedTarget;
    var appliance = trigger && trigger.dataset ? trigger.dataset.appliance : '';
    if (appliance && fields.appliance.querySelector('option[value="' + appliance + '"]')) {
      fields.appliance.value = appliance;
      announceAppliance();
    }
  });

  modalEl.addEventListener('shown.bs.modal', function () {
    // Focus the first empty field so keyboard users can start typing.
    var first = fields.appliance.value ? fields.name : fields.appliance;
    if (!form.hidden) first.focus();
  });

  // Clear all entered data when the modal closes: nothing is kept in the page.
  modalEl.addEventListener('hidden.bs.modal', resetForm);
})();
