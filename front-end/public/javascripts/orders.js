async function fetchOrders() {
    try {
        // Retrieve token from localStorage
        const token = localStorage.getItem('authToken');
        if (!token) {
            // Redirect to login page if token is missing
            window.location.href = '/login';
            throw new Error('Authentication token is missing');
        }

        const response = await fetch('http://localhost:3000/orders', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status}`);
        }

        const responseData = await response.json();
        console.log('Orders Response:', responseData);

        const orders = responseData.data || [];
        displayOrders(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);

        const errorMessageElement = document.getElementById('order-error-message');
        if (errorMessageElement) {
            errorMessageElement.textContent =
                error.message.includes('Authentication token is missing')
                    ? 'Authentication required. Redirecting to login...'
                    : 'Failed to load orders. Please try again later.';
        }
    }
}

function displayOrders(orders) {
    if (!Array.isArray(orders)) {
        console.error('Invalid orders data:', orders);
        return;
    }

    const tableBody = document.querySelector('#orderTable tbody');
    tableBody.innerHTML = ''; // Clear existing content

    if (orders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6">No orders found</td></tr>';
        return;
    }

    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.orderNumber || 'N/A'}</td>
            <td>${formatDate(order.createdAt)}</td>
            <td>${formatDate(order.updatedAt)}</td>
            <td>${order.userId}</td>
            <td>${order.status || 'N/A'}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Helper function to format dates
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString(); // Adjust format as needed
}

// Add to your DOMContentLoaded event
document.addEventListener('DOMContentLoaded', () => {
    fetchOrders();
});