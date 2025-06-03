async function fetchUsers() {
    try {
        const response = await fetch('http://localhost:3000/users'); // Replace with your API URL
        const responseData = await response.json();
        console.log('Response Data:', responseData); // Inspect the structure of the API response

        // Extract the array of users from the response
        const users = responseData.data || [];
        console.log('Extracted Users:', users);
        displayUsers(users); // Pass the correct data to displayUsers
    } catch (error) {
        console.error('Error fetching users:', error);
        document.getElementById('user-error-message').textContent =
            error.message.includes('Not Found')
                ? 'User endpoint not found. Check server configuration.'
                : error.message;
    }
}

function displayUsers(users) {
    const roles ={
        1: 'Admin',
        2: 'User'
    };

    const memberships = {
        1: 'Bronze',
        2: 'Silver',
        3: 'Gold'
    };
    if (!Array.isArray(users)) {
        console.error('Expected an array of users, but received:', users);
        return;
    }

    if (users.length === 0) {
        console.warn('No users found in the API response.');
        document.getElementById('userTable').innerHTML = '<tr><td colspan="10">No users available.</td></tr>';
        return;
    }

    const tableBody = document.querySelector('#userTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows

    users.forEach(user => {
        const row = document.createElement('tr');
        const roleName = roles[user.roleId] || 'Unknown Role';
        const membershipName = memberships[user.membershipId] || 'No Membership';
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.firstname}</td>
            <td>${user.lastname}</td>
            <td>${user.email}</td>
            <td>${user.address}</td>
            <td>${user.phone}</td>
            <td>${roleName}</td>
            <td>${membershipName}</td>
            <td>
                <button>Edit</button>
                <button>Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
});