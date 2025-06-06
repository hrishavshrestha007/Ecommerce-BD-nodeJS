async function fetchUsers() {
    try {
        const token = sessionStorage.getItem('authToken');
        if (!token) {
            alert('No token found. Please log in again.');
            window.location.href = '/login';
            return;
        }

        const response = await fetch(`http://localhost:3000/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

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
    const roles = {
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
                <button class="btn btn-warning" onclick="editUser(${user.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

async function updateUser() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const userId = document.getElementById('editUserId').value;

    const updatedUser = {
        username: document.getElementById('editUsername').value,
        firstname: document.getElementById('editFirstName').value,
        lastname: document.getElementById('editLastName').value,
        email: document.getElementById('editEmail').value,
        address: document.getElementById('editAddress').value,
        phone: document.getElementById('editTelephone').value,
        roleId: parseInt(document.getElementById('editRole').value),
        membershipId: parseInt(document.getElementById('editMembership').value)
    };

    console.log('Sending user update:', updatedUser); // ✅ log it

    try {
        const response = await fetch(`http://localhost:3000/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedUser)
        });

        const result = await response.json();
        console.log('Update User Response:', result);

        if (!response.ok) {
            alert('Failed to update user: ' + result.message);
        } else {
            alert('User updated successfully!');
            location.reload(); // optional
        }
    } catch (err) {
        console.error('Error updating user:', err);
    }
}


async function editUser(userId) {
    try {
        const response = await fetch(`http://localhost:3000/users/${userId}`);
        const responseData = await response.json();
        const user = responseData.data || {};

        document.getElementById('editUserId').value = user.id;
        document.getElementById('editUsername').value = user.username || '';
        document.getElementById('editFirstName').value = user.firstname || '';
        document.getElementById('editLastName').value = user.lastname || '';
        document.getElementById('editEmail').value = user.email || '';
        document.getElementById('editAddress').value = user.address || '';
        document.getElementById('editTelephone').value = user.phone || '';
        document.getElementById('editRole').value = user.roleId || '';
        document.getElementById('editMembership').value = user.membershipId || '';

        const editModal = new bootstrap.Modal(document.getElementById('editUserModal'));
        editModal.show();
    } catch (err) {
        console.error('Error fetching user details:', err);
        alert('Failed to load user for editing.');
    }
}

function deleteUser() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const userId = prompt('Enter the ID of the user to delete:');
    if (!userId) return;

    fetch(`http://localhost:3000/users/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete user');
            }
            return response.json();
        })
        .then(() => {
            alert('User marked as deleted successfully');
            updateUserRow(userId); // Update the table row to show isDeleted: Yes
        })
        .catch(error => {
            console.error('Error deleting user:', error);
            alert(error.message);
        });
}

function updateUserRow(userId) {
    // Locate the table row using the userId
    const row = document.querySelector(`[data-user-id="${userId}"]`);
    if (row) {
        // Update the row to indicate the user is deleted
        row.classList.add('deleted'); // Add a CSS class for styling
        row.querySelector('.status').textContent = 'Deleted'; // Update the status cell
    } else {
        console.warn(`Row with userId ${userId} not found.`);
    }
}


document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
});