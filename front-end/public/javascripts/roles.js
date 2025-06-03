async function fetchRoles() {
    try {
        const response = await fetch('http://localhost:3000/roles'); // Replace with your API URL
        const responseData = await response.json();
        console.log('Response Data:', responseData); // Inspect the structure of the API response

        // Extract the array of roles from the response
        const roles = responseData.data || []; // Correctly access the data array
        console.log('Extracted Roles:', roles);
        displayRoles(roles); // Pass the correct data to displayRoles
    } catch (error) {
        console.error('Error fetching roles:', error);
        document.getElementById('role-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Role endpoint not found. Check server configuration.'
                : error.message;
    }
}

function displayRoles(roles) {
    if (!Array.isArray(roles)) {
        console.error('Expected an array of roles, but received:', roles);
        return;
    }

    if (roles.length === 0) {
        console.warn('No roles found in the API response.');
        document.getElementById('roleTable').innerHTML = '<tr><td colspan="3">No roles available.</td></tr>';
        return;
    }

    const tableBody = document.querySelector('#roleTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows

    roles.forEach(role => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${role.id}</td>
            <td>${role.name}</td>
            <td>
                <button>Edit</button>
                <button>Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchRoles();
});

module.exports = { fetchRoles };