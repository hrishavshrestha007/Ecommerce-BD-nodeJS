// ✅ 1. Fetch products from server
async function fetchProducts() {
    try {
        const response = await fetch('http://localhost:3000/products');
        const responseData = await response.json();
        const products = responseData.data?.data || [];
        displayProducts(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        document.getElementById('product-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Product endpoint not found. Check server configuration.'
                : error.message;
    }
}

// ✅ 2. Display them in the table
function displayProducts(products) {
    if (!Array.isArray(products)) return;

    const tableBody = document.querySelector('#productTable tbody');
    tableBody.innerHTML = '';

    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="14">No products available.</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', product.id);
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.description}</td>
            <td>${product.unitprice}</td>
            <td>${product.discount || '0'}</td>
            <td>${product.imgurl}</td>
            <td><img src="${product.imgurl}" alt="${product.name}" width="50"></td>
            <td>${product.quantity}</td>
            <td data-brand-id="${product.brandId}">${product.brand}</td>
            <td data-category-id="${product.categoryId}">${product.category}</td>
            <td class="is-deleted-cell">${product.isdeleted ? 'Yes' : 'No'}</td>
            <td>${product.createdAt}</td>
            <td>
                <button class="btn btn-warning" onclick="updateButton(${product.id})">Edit</button>
                <button class="btn btn-danger " onclick="deleteButton(${product.id})" >Delete</button>
            </td>
        `;
        tableBody.appendChild(row);

    });
}

// ✅ 3. Handle delete button click
function deleteButton() {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const productId = prompt('Enter the ID of the product to delete:');
    if (!productId) return;

    fetch(`http://localhost:3000/products/${productId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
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

// ✅ Update the table row to show isDeleted: Yes
function updateButton(productId) {
    // Get row data from the table
    const row = document.querySelector(`tr[data-id="${productId}"]`);
    if (!row) return;

    const cells = row.children;

    // Populate the modal form with row data
    document.getElementById('editProductId').value = cells[0].textContent;
    document.getElementById('editProductName').value = cells[1].textContent;
    document.getElementById('editProductDescription').value = cells[2].textContent;
    document.getElementById('editProductUnitPrice').value = cells[3].textContent;
    document.getElementById('editProductDiscount').value = cells[4].textContent || 0;
    document.getElementById('editProductImageUrl').value = cells[5].textContent;
    document.getElementById('editProductQuantity').value = cells[7].textContent;
    document.getElementById('editProductBrand').value = cells[8].getAttribute('data-id');
    document.getElementById('editProductCategory').value = cells[9].getAttribute('data-id');

    document.getElementById('editProductIsDeleted').checked = cells[10].textContent.trim() === 'Yes';

    // Show the modal
    const editModal = new bootstrap.Modal(document.getElementById('editProductModal'));
    editModal.show();
}

async function updateProduct() {
    const productId = document.getElementById('editProductId').value;

    const updatedData = {
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDescription').value,
        unitPrice: parseFloat(document.getElementById('editProductUnitPrice').value),
        discount: parseFloat(document.getElementById('editProductDiscount').value) || 0,
        imgUrl: document.getElementById('editProductImageUrl').value,
        quantity: parseInt(document.getElementById('editProductQuantity').value, 10),
        brandId: document.getElementById('editProductBrand').value,
        categoryId: document.getElementById('editProductCategory').value,
        isDeleted: document.getElementById('editProductIsDeleted').checked
    };

    console.log('Payload being sent:', JSON.stringify(updatedData));


    try {
        const token = sessionStorage.getItem('authToken');
        if (!token) {
            alert('No token found. Please log in again.');
            window.location.href = '/login';
            return;
        }

        const response = await fetch(`http://localhost:3000/products/${productId}`, {
            method: 'PUT',
            headers: {
                'Autherization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedData)
        });

        console.log('Response Status:', response.status);

        if (!response.ok) {
            const errorDetails = await response.text(); // Log raw response
            console.error('Server response:', errorDetails);
            throw new Error('Failed to update product');
        }

        const responseData = await response.json();
        console.log('Response Data:', responseData);

        if (responseData.success || responseData.status === 'success') {
            alert('Product updated successfully!');
        } else {
            alert(`Failed to update product: ${responseData.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error updating product:', error);
        alert(`Update failed: ${error.message}`);
    }
}

// ✅ Update the table row to show isDeleted: Yes
function updateTableRow(productId) {
    const tableRow = document.querySelector(`tr[data-id="${productId}"]`);
    if (tableRow) {
        const isDeletedCell = tableRow.querySelector('.is-deleted-cell');
        if (isDeletedCell) {
            isDeletedCell.textContent = 'Yes'; // Update the isDeleted column
        }

    }
}

// ✅ 4. Run on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
});
