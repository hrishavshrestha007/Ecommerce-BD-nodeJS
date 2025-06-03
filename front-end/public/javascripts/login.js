async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('typeUsernameX').value;
    const password = document.getElementById('typePasswordX').value;

    try {
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
    
        const contentType = response.headers.get('content-type');
        const data = contentType?.includes('application/json') 
            ? await response.json() 
            : await response.text();
    
        if (response.ok && data.result === "success") {
            // Correctly access the redirectUrl from the nested data object
            window.location.href = data.data.redirectUrl;
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Error during login:', error);
        alert('An error occurred during login.');
    }
    

}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('login').addEventListener('submit', handleLogin);
});