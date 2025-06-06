async function fetchBrands() {
    try {
        const response = await fetch('http://localhost:3000/brands'); // Replace with your API URL
        const responseData = await response.json();
        console.log('Response Data:', responseData); // Inspect the structure of the API response

        // Extract the array of brands from the response
        const brands = responseData.data || []; // Correctly access the data array
        console.log('Extracted Brands:', brands);
        displayBrands(brands); // Pass the correct data to displayBrands
    } catch (error) {
        console.error('Error fetching brands:', error);
        document.getElementById('brand-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Brand endpoint not found. Check server configuration.'
                : error.message;
    }
}

function displayBrands(brands) {
    if (!Array.isArray(brands)) {
        console.error('Expected an array of brands, but received:', brands);
        return;
    }

    if (brands.length === 0) {
        console.warn('No brands found in the API response.');
        document.getElementById('brandTable').innerHTML = '<tr><td colspan="5">No brands available.</td></tr>';
        return;
    }

    const tableBody = document.querySelector('#brandTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows

    brands.forEach(brand => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${brand.id}</td>
            <td>${brand.name}</td>
            <td>
                <button class="btn btn-warning" onclick="editBrand(${brand.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteBrand(${brand.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

async function updateBrand() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const brandId = document.getElementById('editBrandId').value;
    const brandName = document.getElementById('editBrandName').value.trim();

    if (!brandName) {
        alert('Brand name cannot be empty.');
        return;
    }

    const updatedBrand = {
        name: brandName
    };

    try {
        const response = await fetch(`http://localhost:3000/brands/${brandId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedBrand)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Update failed:', errorText);
            alert('Failed to update brand');
            return;
        }

        const result = await response.json();
        console.log('Updated brand:', result);
        alert('Brand updated successfully!');

        // Optionally refresh the brand list or update the row in table
        fetchBrands();

        // Hide the modal after successful update
        bootstrap.Modal.getInstance(document.getElementById('editBrandModal')).hide();
    } catch (error) {
        console.error('Error updating brand:', error);
        alert('An error occurred while updating the brand.');
    }
}

async function editBrand(brandId) {
    try {
        const response = await fetch(`http://localhost:3000/brands/${brandId}`);
        const data = await response.json();
        const brand = data.data; // adjust if your API response differs

        document.getElementById('editBrandId').value = brand.id;
        document.getElementById('editBrandName').value = brand.name || '';

        const editModal = new bootstrap.Modal(document.getElementById('editBrandModal'));
        editModal.show();
    } catch (err) {
        console.error('Error fetching brand details:', err);
        alert('Failed to load brand for editing.');
    }
}

function deleteBrand() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const productId = prompt('Enter the ID of the brand to delete:');
    if (!productId) return;

    fetch(`http://localhost:3000/brands/${productId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isDeleted: true })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete product');
            }
            return response.json();
        })
        .then(() => {
            alert('Product marked as deleted successfully');
            updateTableRow(productId); // Update the table row to show isDeleted: Yes
        })
        .catch(error => {
            console.error('Error deleting product:', error);
            alert(error.message);
        });
}

function updateTableRow(productId) {
    // Locate the table row using the productId
    const row = document.querySelector(`[data-brand-id="${productId}"]`);
    if (row) {
        // Update the row to indicate the brand is deleted
        row.classList.add('deleted'); // Add a CSS class for styling
        row.querySelector('.status').textContent = 'Deleted'; // Update the status cell
    } else {
        console.warn(`Row with productId ${productId} not found.`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchBrands();
});
