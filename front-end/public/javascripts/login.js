async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Construct login data
    const loginData = {
        username: username,
        password: password
    };

    try {
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)

        });

        const result = await response.json();
        if (result.result === 'success') {
            // Store authentication data
            sessionStorage.setItem('authToken', result.data.token);
            sessionStorage.setItem('name', result.data.name);

            // Update navbar immediately
            updateNavbarWithName(result.data.name);

            // Redirect to products page
            window.location.href = '/products';
        } else {
            // Show error message from server or default message
            alert(result.message || result.data?.result || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
    }
}

// Function to update the navbar with the first name
function updateNavbarWithName(name) {
    const navbarElement = document.getElementById('navbarUser');
    if (navbarElement) {
        navbarElement.textContent = `Welcome, ${name}`;
    }
}

// Add event listener properly
document.addEventListener('DOMContentLoaded', function () {
    const loginButton = document.getElementById('loginButton');
    if (loginButton) {
        loginButton.addEventListener('click', handleLogin);
    }

    // Check if user is already logged in when page loads
    const storedName = sessionStorage.getItem('name');
    if (storedName) {
        updateNavbarWithName(storedName);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const loginMessage = document.getElementById('loginMessage');
    if (loginMessage) {
        loginMessage.style.display = 'block';
    } else {
        console.error('Element with id "loginMessage" not found.');
    }
});