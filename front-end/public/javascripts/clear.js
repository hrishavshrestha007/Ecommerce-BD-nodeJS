document.getElementById('clearButton').addEventListener('click', async function () {
    try {
        // Clear the search input
        document.getElementById('searchForm').value = '';

        // Reset dropdowns if needed
        document.querySelectorAll('.form-select').forEach(select => {
            select.selectedIndex = 0;
        });

        // Clear the table
        document.querySelector('#productTable tbody').innerHTML = '';

        // Fetch all products
        const response = await fetch('http://localhost:3000/products');
        const responseData = await response.json();
        const products = responseData.data?.data || [];
        displayProducts(products);
    } catch (error) {
        console.error('Clear failed:', error);
        alert('Failed to reset products. Check console for details.');
    }
});