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
            <td>${product.brand}</td>
            <td>${product.category}</td>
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
    const productId = prompt('Enter the ID of the product to delete:');
    if (!productId) return;

    fetch(`http://localhost:3000/products/${productId}`, {
        method: 'DELETE',
        headers: {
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
