fetch('components/header.html')
    .then(response => {
        if (!response.ok) {
            throw new Error('Header could not be loaded');
        }
        return response.text();
    })
    .then(async html => {
        document.getElementById('site-header').innerHTML = html;

        // Official government banner
        const toggleBtn = document.querySelector('.gov-banner__toggle');
        const panel = document.getElementById('gov-banner-panel');

        if (toggleBtn && panel) {
            toggleBtn.addEventListener('click', () => {
                const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
                toggleBtn.setAttribute('aria-expanded', String(!expanded));
                panel.classList.toggle('open', !expanded);
            });
        }

        // Responsive navigation and search panel
        const menuToggle = document.querySelector('.mobile-menu-toggle');
        const headerTools = document.querySelector('.header-tools');

        if (menuToggle && headerTools) {
            menuToggle.addEventListener('click', () => {
                const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
                const shouldOpen = !isOpen;

                menuToggle.setAttribute('aria-expanded', String(shouldOpen));
                headerTools.classList.toggle('mobile-open', shouldOpen);
                menuToggle.setAttribute(
                    'aria-label',
                    shouldOpen ? 'Close navigation menu' : 'Open navigation menu'
                );
            });
        }

        // Public, read-only Firestore listener for the government information bar.
        // Firebase web configuration is public by design; Firestore Rules protect writes.
        const firebaseConfig = {
            apiKey: "AIzaSyCYxZRvhGOSO6KntJKFB8cQdlE5a2XVAaQ",
            authDomain: "moeezland-id.firebaseapp.com",
            projectId: "moeezland-id",
            storageBucket: "moeezland-id.firebasestorage.app",
            messagingSenderId: "979635453691",
            appId: "1:979635453691:web:29d320a19c635972273a5e"
        };

        const alertBar = document.getElementById('government-alert');
        const alertMessage = document.getElementById('government-alert-message');

        // Keep the notice hidden until Firestore supplies an enabled, valid document.
        if (alertBar && alertMessage) {
            alertBar.hidden = true;

            try {
                const { initializeApp, getApps } =
                    await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js');
                const { getFirestore, doc, onSnapshot } =
                    await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js');

                const app = getApps().length
                    ? getApps().find(existingApp => existingApp.name === '[DEFAULT]') ||
                      initializeApp(firebaseConfig)
                    : initializeApp(firebaseConfig);

                const db = getFirestore(app);
                const advisoryRef = doc(db, 'siteSettings', 'travelAdvisory');

                onSnapshot(advisoryRef, snapshot => {
                    if (!snapshot.exists()) {
                        alertBar.hidden = true;
                        return;
                    }

                    const data = snapshot.data();
                    const enabled = data.enabled === true;
                    const message = typeof data.message === 'string'
                        ? data.message.trim()
                        : '';

                    if (!enabled || !message) {
                        alertBar.hidden = true;
                        return;
                    }

                    // textContent prevents stored content from being interpreted as HTML.
                    alertMessage.textContent = message;
                    alertBar.hidden = false;
                }, error => {
                    console.error('Government notice could not be loaded:', error);
                    alertBar.hidden = true;
                });
            } catch (error) {
                console.error('Firebase initialisation failed for government notice:', error);
                alertBar.hidden = true;
            }
        }
    })
    .catch(error => console.error(error));
