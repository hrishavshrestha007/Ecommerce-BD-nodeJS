async function fetchRoles() {
    try {
        const token = sessionStorage.getItem('authToken');
        if (!token) {
            alert('No token found. Please log in again.');
            window.location.href = '/login';
            return;
        }

        const response = await fetch(`http://localhost:3000/roles`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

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
                <button class="btn btn-warning" onclick="editRole(${role.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteRole(${role.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

async function updateRole() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const roleId = document.getElementById('editRoleId').value;
    const roleName = document.getElementById('editRoleName').value.trim();

    if (!roleName) {
        alert('Role name cannot be empty.');
        return;
    }

    const updatedRole = {
        name: roleName
    };

    try {
        const response = await fetch(`http://localhost:3000/roles/${roleId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedRole)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Update failed:', errorText);
            alert('Failed to update role');
            return;
        }

        const result = await response.json();
        console.log('Updated role:', result);
        alert('Role updated successfully!');

        // Optionally refresh the role list or update the row in table
        fetchRoles();

        // Hide the modal after successful update
        bootstrap.Modal.getInstance(document.getElementById('editRoleModal')).hide();
    } catch (error) {
        console.error('Error updating role:', error);
        alert('An error occurred while updating the role.');
    }
}

async function editRole(roleId) {
    try {
        const response = await fetch(`http://localhost:3000/roles/${roleId}`);
        const data = await response.json();
        const role = data.data.data || {};

        document.getElementById('editRoleId').value = role.id;
        document.getElementById('editRoleName').value = role.name || '';

        const editModal = new bootstrap.Modal(document.getElementById('editRoleModal'));
        editModal.show();
    } catch (err) {
        console.error('Error fetching role details:', err);
        alert('Failed to load role for editing.');
    }
}

function deleteRole() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }
    
    const roleId = prompt('Enter the ID of the role to delete:');
    if (!roleId) return;

    fetch(`http://localhost:3000/roles/${roleId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isDeleted: true })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete role');
            }
            return response.json();
        })
        .then(() => {
            alert('Role marked as deleted successfully');
            updateRoleRow(roleId); // Update the table row to show isDeleted: Yes
        })
        .catch(error => {
            console.error('Error deleting role:', error);
            alert(error.message);
        });
}

function updateRoleRow(roleId) {
    // Locate the table row using the roleId
    const row = document.querySelector(`[data-role-id="${roleId}"]`);
    if (row) {
        // Update the row to indicate the role is deleted
        row.classList.add('deleted'); // Add a CSS class for styling
        row.querySelector('.status').textContent = 'Deleted'; // Update the status cell
    } else {
        console.warn(`Row with roleId ${roleId} not found.`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchRoles();
});