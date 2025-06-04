// Updated handleLogout function
async function handleLogout(event) {
    event.preventDefault();

    try {
        const response = await fetch('http://localhost:3000/users/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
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