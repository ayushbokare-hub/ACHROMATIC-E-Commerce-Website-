document.addEventListener('DOMContentLoaded', () => {
    // Handle Login/Signup Tabs Switching
    const loginBox = document.querySelector('.login-box');
    const signupBox = document.querySelector('.signup-box');
    const toSignupBtn = document.getElementById('to-signup');
    const toLoginBtn = document.getElementById('to-login');
    const imageBox = document.querySelector('.image-box');
    const formBox = document.querySelector('.form-box');

    // Login and Signup Images
    const loginImage = "https://i.etsystatic.com/41522416/r/il/2d721d/6519317704/il_1588xN.6519317704_6ddq.jpg";
    const signupImage = "https://i.etsystatic.com/41522416/r/il/7c2aed/6585983533/il_1588xN.6585983533_3txs.jpg";

    if (toSignupBtn && toLoginBtn && loginBox && signupBox && imageBox) {
        
        // Helper to smoothly transition background images
        function updateImage(url) {
            const newLayer = document.createElement('div');
            newLayer.style.position = 'absolute';
            newLayer.style.inset = '0';
            newLayer.style.backgroundSize = 'cover';
            newLayer.style.backgroundPosition = 'center';
            newLayer.style.backgroundImage = `url('${url}')`;
            newLayer.style.opacity = '0';
            newLayer.style.transition = 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out';
            // Start slightly zoomed in for a premium feel
            newLayer.style.transform = 'scale(1.05)'; 

            imageBox.appendChild(newLayer);
            
            // Trigger reflow
            void newLayer.offsetWidth; 

            // Fade in and zoom out slightly
            newLayer.style.opacity = '1';
            newLayer.style.transform = 'scale(1)';

            setTimeout(() => {
                while (imageBox.children.length > 1) {
                    imageBox.removeChild(imageBox.firstChild);
                }
            }, 800);
        }

        // Set initial image
        updateImage(loginImage);

        toSignupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginBox.classList.remove('active');
            signupBox.classList.add('active');
            updateImage(signupImage);
            if (formBox) formBox.classList.add('signup-mode');
        });

        toLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            signupBox.classList.remove('active');
            loginBox.classList.add('active');
            updateImage(loginImage);
            if (formBox) formBox.classList.remove('signup-mode');
        });
    }

    // Handle Form Submissions with LocalStorage Backend
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            // Fetch users from localStorage
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                // Save active session
                localStorage.setItem('activeUser', JSON.stringify(user));
                
                // Redirect logic
                if (user.role === 'buyer') {
                    window.location.href = 'buyer.html';
                } else {
                    window.location.href = 'seller.html';
                }
            } else {
                alert('Invalid email or password.');
            }
        });
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const role = document.querySelector('input[name="role"]:checked').value;

            // Fetch users from localStorage
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Check if email already exists
            if (users.find(u => u.email === email)) {
                alert('Email already in use!');
                return;
            }

            // Create and save new user
            const newUser = { id: Date.now(), fullName, email, password, role };
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            alert(`Account created successfully! You are registered as a ${role}.`);
            // Switch to login tab automatically
            document.getElementById('to-login').click();
        });
    }
});