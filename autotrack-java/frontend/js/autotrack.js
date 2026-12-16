document.addEventListener('DOMContentLoaded', function () {
    // Client-side form validation for all AutoTrack forms
    const forms = document.querySelectorAll('form[data-validate="true"]');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (event) {
            const requiredInputs = form.querySelectorAll('[required]');
            let valid = true;
            requiredInputs.forEach(function (input) {
                if (!input.value || !input.value.trim()) {
                    valid = false;
                    input.style.borderColor = '#dc2626';
                } else {
                    input.style.borderColor = '#cbd5e1';
                }
            });
            const positiveNumbers = form.querySelectorAll('input[data-positive="true"]');
            positiveNumbers.forEach(function (num) {
                if (parseFloat(num.value) <= 0 || isNaN(parseFloat(num.value))) {
                    valid = false;
                    num.style.borderColor = '#dc2626';
                }
            });
            if (!valid) {
                event.preventDefault();
                alert('Please complete all required fields with valid values before submitting.');
            }
        });
    });
});
