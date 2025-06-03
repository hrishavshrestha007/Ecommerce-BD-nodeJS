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
                <button>Edit</button>
                <button>Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchCategories();
});