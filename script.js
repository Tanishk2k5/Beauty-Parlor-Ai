// Add a staggered entrance animation for service cards when they scroll into view
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.service-card');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay based on original index 
                // Using Array.from to get true index isn't needed here if we just use a small delay based on DOM order
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Set initial state
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(card);
    });

    // Chat button interaction & Chatbot Logic
    const chatBtn = document.querySelector('.chat-btn');
    const chatContainer = document.getElementById('chatContainer');
    const closeChatBtn = document.getElementById('closeChatBtn');
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');

    if (chatBtn && chatContainer) {
        chatBtn.addEventListener('click', () => {
            // Add a simple pulse animation wrapper
            chatBtn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                chatBtn.style.transform = '';
            }, 150);

            // Toggle Chat Windows
            chatContainer.classList.toggle('chat-hidden');
            chatContainer.classList.toggle('chat-visible');
            if (chatContainer.classList.contains('chat-visible')) {
                setTimeout(() => chatInput.focus(), 300);
            }
        });

        closeChatBtn.addEventListener('click', () => {
            chatContainer.classList.add('chat-hidden');
            chatContainer.classList.remove('chat-visible');
        });
    }

    // Chatbot State Machine
    let botState = 'IDLE'; // IDLE, BOOKING_SERVICE, BOOKING_DATE, BOOKING_TIME
    let bookingData = { service: '', date: '', time: '' };

    const priceInfo = {
        hair: "Haircuts start at ₹299. Coloring and treatments vary.",
        skin: "Facials start at ₹199. Advanced peels are extra.",
        bridal: "Bridal makeup begins at ₹4,999.",
        nails: "Manicures start at ₹249.",
        waxing: "Waxing starts at ₹99.",
        threading: "Threading starts at ₹30."
    };

    const slots = ["10:00 AM", "11:30 AM", "2:00 PM", "4:30 PM", "6:00 PM"];

    function addMessage(text, sender = 'bot') {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}-message`;
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function generateBotResponse(text) {
        const lowerText = text.toLowerCase();

        if (botState === 'BOOKING_SERVICE') {
            const matchedService = Object.keys(priceInfo).find(s => lowerText.includes(s));
            if (matchedService || lowerText.length > 2) {
                bookingData.service = matchedService || text;
                botState = 'BOOKING_DATE';
                return `Great, you've selected ${bookingData.service}. What date would you like to book? (e.g., Tomorrow, 25th Oct)`;
            }
            return "Please tell me which service you'd like to book (e.g., Hair, Bridal, Skin).";
        }

        if (botState === 'BOOKING_DATE') {
            bookingData.date = text;
            botState = 'BOOKING_TIME';
            return `Got it for ${text}. Here are the available slots: ${slots.join(', ')}. Which time works best for you?`;
        }

        if (botState === 'BOOKING_TIME') {
            bookingData.time = text;
            botState = 'IDLE';
            return `Awesome! Your booking for ${bookingData.service} on ${bookingData.date} around ${bookingData.time} is confirmed! ✨ We'll see you then!`;
        }

        // Default IDLE State logic
        if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('charge')) {
            const matchedService = Object.keys(priceInfo).find(s => lowerText.includes(s));
            if (matchedService) {
                return priceInfo[matchedService];
            }
            return "Our specific prices are: Hair from ₹299, Skin from ₹199, Bridal from ₹4999, Nails from ₹249. What service are you interested in?";
        }

        if (lowerText.includes('book') || lowerText.includes('appointment') || lowerText.includes('schedule')) {
            botState = 'BOOKING_SERVICE';
            return "I'd love to help you book an appointment! What service are you looking for? (e.g., Hair, Skin, Bridal, Nails)";
        }

        if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('hey')) {
            return "Hello gorgeous! How can I assist you today? You can ask me for prices or book an appointment.";
        }

        if (lowerText.includes('slot') || lowerText.includes('time') || lowerText.includes('available')) {
            return `We typically have these slots available today/tomorrow: ${slots.join(', ')}. Would you like to book one?`;
        }

        return "I'm not exactly sure, but I can help you with pricing, available slots, or booking an appointment! Try saying 'Book a haircut'.";
    }

    function handleUserInput() {
        const text = chatInput.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        chatInput.value = '';

        // Disable input briefly
        chatInput.disabled = true;

        setTimeout(() => {
            const response = generateBotResponse(text);
            addMessage(response, 'bot');
            chatInput.disabled = false;
            chatInput.focus();
        }, 500 + Math.random() * 500); // simulate thinking
    }

    if (sendChatBtn && chatInput) {
        sendChatBtn.addEventListener('click', handleUserInput);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleUserInput();
        });
    }

    // Modal & Scroll Logic
    const bookNowBtn = document.getElementById('bookNowBtn');
    const viewWaitTimesBtn = document.getElementById('viewWaitTimesBtn');
    const bookingModal = document.getElementById('bookingModal');
    const availabilityModal = document.getElementById('availabilityModal');
    const closeModals = document.querySelectorAll('.modal-close');
    const bookingForm = document.getElementById('bookingForm');
    const downArrow = document.querySelector('.scrolldown-indicator');

    function openModal(modal) {
        if (modal) modal.classList.add('active');
    }

    function closeModal(modal) {
        if (modal) modal.classList.remove('active');
    }

    if (bookNowBtn) {
        bookNowBtn.addEventListener('click', () => openModal(bookingModal));
    }

    if (viewWaitTimesBtn) {
        viewWaitTimesBtn.addEventListener('click', () => openModal(availabilityModal));
    }

    closeModals.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.getAttribute('data-target');
            closeModal(document.getElementById(targetId));
        });
    });

    // Close on click outside
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal(overlay);
            }
        });
    });

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Simulate a successful booking
            bookingForm.innerHTML = `<div style="text-align:center; padding: 2rem 0;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">✨</div>
                <h4 style="font-size: 1.25rem; margin-bottom: 0.5rem; color: #2e7d32;">Booking Confirmed!</h4>
                <p style="color: #666;">We look forward to seeing you. You will receive a confirmation message shortly.</p>
                <button class="btn btn-primary" style="margin-top: 1.5rem;" onclick="document.getElementById('bookingModal').classList.remove('active')">Done</button>
            </div>`;
        });
    }

    if (downArrow) {
        downArrow.style.cursor = 'pointer';
        downArrow.addEventListener('click', () => {
            const servicesSection = document.getElementById('servicesSection');
            if (servicesSection) {
                servicesSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
});
