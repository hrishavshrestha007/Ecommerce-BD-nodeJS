/* async function searchProducts(query) {
    try {
        const response = await fetch(`http://localhost:3000/search?type=${(type)}&query=${(query)}`);
        const responseData = await response.json();
        const products = responseData.data?.data || [];
        displaySearchResults(products);
    } catch (error) {
        console.error('Error fetching search results:', error);
        document.getElementById('search-error-message').textContent =
            error.message.includes('Not Found')
                ? 'Search endpoint not found. Check server configuration.'
                : error.message;
    }
}

// Event listener for the search form submission
document.getElementById('searchForm').addEventListener('submit', function (event) {
    event.preventDefault();
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        searchProducts(query);
    } else {
        document.getElementById('search-error-message').textContent = 'Please enter a search term.';
    }
});

// Event listener for the search button click
document.getElementById('searchButton').addEventListener('click', function () {
    const query = document.getElementById('searchInput').value.trim();
    console.log('Search button clicked with query:', query);
    if (query) {
        searchProducts(query);
    } else {
        document.getElementById('search-error-message').textContent = 'Please enter a search term.';
    }
});
*/


///
document.getElementById('searchButton').addEventListener('click', async function () {
    const searchTerm = document.getElementById('searchForm').value.trim();

    if (!searchTerm) {
        alert('Please enter a product name to search.');
        return;
    }

    const response = await fetch(`http://localhost:3000/search?query=${encodeURIComponent(searchTerm)}`);
    const responseData = await response.json();

    const products = responseData.data?.data || responseData.data || responseData.formattedResults || [];
    displaySearchResults(products);
});

function displaySearchResults(products) {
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