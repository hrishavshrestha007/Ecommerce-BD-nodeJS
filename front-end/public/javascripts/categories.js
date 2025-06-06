async function fetchCategories() {
    try {
        const response = await fetch('http://localhost:3000/categories'); // Replace with your API URL
        const responseData = await response.json();
        console.log('Response Data:', responseData); // Inspect the structure of the API response

        // Extract the array of categories from the response
        const categories = responseData.data || []; // Correctly access the data array
        console.log('Extracted Categories:', categories);
        displayCategories(categories); // Pass the correct data to displayCategories
    } catch (error) {
        console.error('Error fetching categories:', error);
        document.getElementById('category-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Category endpoint not found. Check server configuration.'
                : error.message;
    }
}

function displayCategories(categories) {
    if (!Array.isArray(categories)) {
        console.error('Expected an array of categories, but received:', categories);
        return;
    }

    if (categories.length === 0) {
        console.warn('No categories found in the API response.');
        document.getElementById('categoryTable').innerHTML = '<tr><td colspan="5">No categories available.</td></tr>';
        return;
    }

    const tableBody = document.querySelector('#categoryTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows

    categories.forEach(category => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${category.id}</td>
            <td>${category.name}</td>
            <td>
                <button class="btn btn-warning" onclick="editCategory(${category.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteCategory(${category.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

async function updateCategory() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const categoryId = document.getElementById('editCategoryId').value;
    const categoryName = document.getElementById('editCategoryName').value.trim();

    if (!categoryName) {
        alert('Category name cannot be empty.');
        return;
    }

    const updatedCategory = {
        name: categoryName
    };

    try {
        const response = await fetch(`http://localhost:3000/categories/${categoryId}`, {
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json' },
            body: JSON.stringify(updatedCategory)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Update failed:', errorText);
            alert('Failed to update category');
            return;
        }

        const result = await response.json();
        console.log('Updated category:', result);
        alert('Category updated successfully!');

        // Optionally refresh the category list or update the row in table
        fetchCategories();

        // Hide the modal after successful update
        bootstrap.Modal.getInstance(document.getElementById('editCategoryModal')).hide();
    } catch (error) {
        console.error('Error updating category:', error);
        alert('An error occurred while updating the category.');
    }
}

async function editCategory(categoryId) {
    try {
        const response = await fetch(`http://localhost:3000/categories/${categoryId}`);
        const data = await response.json();
        const category = data.data.data || {}; 

        document.getElementById('editCategoryId').value = category.id;
        document.getElementById('editCategoryName').value = category.name || '';

        const editModal = new bootstrap.Modal(document.getElementById('editCategoryModal'));
        editModal.show();
    } catch (err) {
        console.error('Error fetching category details:', err);
        alert('Failed to load category for editing.');
    }
}

function deleteCategory() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const categoryId = prompt('Enter the ID of the category to delete:');
    if (!categoryId) return;

    fetch(`http://localhost:3000/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isDeleted: true })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete category');
            }
            return response.json();
        })
        .then(() => {
            alert('Category marked as deleted successfully');
            updateCategoryRow(categoryId); // Update the table row to show isDeleted: Yes
        })
        .catch(error => {
            console.error('Error deleting category:', error);
            alert(error.message);
        });
}

function updateCategoryRow(categoryId) {
    // Locate the table row using the categoryId
    const row = document.querySelector(`[data-category-id="${categoryId}"]`);
    if (row) {
        // Update the row to indicate the category is deleted
        row.classList.add('deleted'); // Add a CSS class for styling
        row.querySelector('.status').textContent = 'Deleted'; // Update the status cell
    } else {
        console.warn(`Row with categoryId ${categoryId} not found.`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchCategories();
});