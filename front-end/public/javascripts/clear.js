document.getElementById('clearButton').addEventListener('click', async function (e) {
    e.preventDefault(); // Prevent default reset behavior if needed

    // Clear all fields
    document.getElementById('searchInput').value = '';
    document.querySelector('select[name="category"]').selectedIndex = 0;
    document.querySelector('select[name="brand"]').selectedIndex = 0;

    // Optional: clear any error message
    const errorMsg = document.getElementById('search-error-message');
    if (errorMsg) errorMsg.textContent = '';

    // ✅ Optionally reload all products (like a default search)
    try {
        const response = await fetch('http://localhost:3000/products'); // Adjust this route to your backend
        const responseData = await response.json();

        console.log('Reloaded all products:', responseData);

        const products = responseData.data?.data || [];
        displaySearchResults(products);
    } catch (error) {
        console.error('❌ Failed to reload all products:', error);
        alert('Failed to reload all products.');
    }
});
