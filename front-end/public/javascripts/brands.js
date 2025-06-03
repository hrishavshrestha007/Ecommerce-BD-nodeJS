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
                <button>Edit</button>
                <button>Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    fetchBrands();
});
