// Updated handleLogout function
async function handleLogout(event) {
    event.preventDefault();

    // Retrieve the token from local storage (or session storage/cookies)
    const token = localStorage.getItem('token'); // Adjust storage method if needed

    if (!token) {
        alert('No token found. Please log in again.');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
            },
        });

        if (response.redirected) {
            window.location.href = response.url;
        } else {
            const contentType = response.headers.get('content-type');
            const data = contentType?.includes('application/json') 
                ? await response.json() 
                : await response.text();

            if (response.ok && data.result === "success") {
                // Clear the token from local storage
                localStorage.removeItem('authToken');
                window.location.href = '/login';
            } else {
                alert(data.error || 'Logout failed');
            }
        }
    } catch (error) {
        console.error('Error during logout:', error);
        alert('An error occurred during logout.');
    }
}

// Attach event listener to the logout button
document.getElementById('logoutButton').addEventListener('click', handleLogout);