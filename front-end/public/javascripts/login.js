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
        console.log('Response status:', response); 

        const result = await response.json();
        console.log('Login response:', result); 

        if (result.result === 'success') {
            // Store authentication data
            sessionStorage.setItem('authToken', result.token);
            sessionStorage.setItem('firstName', result.firstName);
            console.log('Login successful:', result.token, result.firstName);
            
            // Update navbar immediately
            updateNavbarWithFirstName(result.firstName);
            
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
function updateNavbarWithFirstName(firstName) {
    const navbarElement = document.getElementById('navbarUser');
    if (navbarElement) {
        navbarElement.textContent = `Welcome, ${firstName}`;
    }
}

// Add event listener properly
document.addEventListener('DOMContentLoaded', function() {
    const loginButton = document.getElementById('loginButton');
    if (loginButton) {
        loginButton.addEventListener('click', handleLogin);
    }
    
    // Check if user is already logged in when page loads
    const storedFirstName = sessionStorage.getItem('firstName');
    if (storedFirstName) {
        updateNavbarWithFirstName(storedFirstName);
    }
});