async function fetchProducts() {
    try {
        const response = await fetch('http://localhost:3000/products'); // Replace with your API URL
        const responseData = await response.json();
        console.log('Response Data:',responseData); // Inspect the structure of the API response

        // Extract the array of products from the response
        const products = responseData.data?.data || [];
        console.log('Extracted Products:', products);
        displayProducts(products); // Pass the correct data to displayProducts
    } catch (error) {
        console.error('Error fetching products:', error);
        document.getElementById('product-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Product endpoint not found. Check server configuration.'
                : error.message;
    }
}

function displayProducts(products) {
    if (!Array.isArray(products)) {
        console.error('Expected an array of products, but received:', products);
        return;
    }

    if (products.length === 0) {
        console.warn('No products found in the API response.');
        document.getElementById('productTable').innerHTML = '<tr><td colspan="14">No products available.</td></tr>';
        return;
    }

    const tableBody = document.querySelector('#productTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows

    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.description}</td>
            <td>${product.unitprice}</td>
            <td>${product.discount || 'N/A'}</td>
            <td>${product.imgurl}</td>
            <td><img src="${product.imgurl}" alt="${product.name}" width="50"></td>
            <td>${product.quantity}</td>
            <td>${product.brand}</td>
            <td>${product.category}</td>
            <td>${product.isdeleted ? 'Yes' : 'No'}</td>
            <td>${product.createdAt}</td>
            <td>
                <button>Edit</button>
                <button>Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
});
