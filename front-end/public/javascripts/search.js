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
// Search form submit event listener
document.getElementById('searchForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const searchTerm = document.getElementById('searchInput').value.trim();
    const category = document.querySelector('select[name="category"]').value;
    const brand = document.querySelector('select[name="brand"]').value;

    const url = new URL('http://localhost:3000/search');
    if (searchTerm) url.searchParams.append('query', searchTerm);
    if (category && category !== 'Select a category') url.searchParams.append('category', category);
    if (brand && brand !== 'Select a brand') url.searchParams.append('brand', brand);

    try {
        const response = await fetch(url);
        const responseData = await response.json();

        console.log('Search response:', responseData);

        //  Adjust this line to match your actual response format
        const products = responseData.data?.items || [];
        console.log(' Parsed products:', products);

        displaySearchResults(products);
    } catch (error) {
        console.error('Search failed:', error);
        alert('Failed to fetch search results.');
    }
});

document.getElementById('searchButton').addEventListener('click', function (e) {
    e.preventDefault();
    const event = new Event('submit', { bubbles: true, cancelable: true });
    document.getElementById('searchForm').dispatchEvent(event);
});

function displaySearchResults(products) {
    const tableBody = document.querySelector('#productTable tbody');
    tableBody.innerHTML = '';

    if (!Array.isArray(products) || products.length === 0) {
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
                <button class="btn btn-danger" onclick="deleteButton(${product.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

