async function fetchOrders() {
    try {
        const token = sessionStorage.getItem('authToken');
        console.log('Auth token:', token);
        if (!token) {
            alert('No token found. Please log in again.');
            window.location.href = '/login';
            return;
        }

        // Check if the user is an admin
        const userRole = sessionStorage.getItem('name'); // Assuming user role is stored in sessionStorage
        console.log('User role:', userRole);
        const url = userRole === 'Admin Support' || userRole === 'Admin' // Adjust this condition based on your role management
            ? 'http://localhost:3000/orders/userOrders' // Admin sees all orders
            : 'http://localhost:3000/orders'; // Regular user sees their own orders


        const response = await fetch(url, {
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

        // Validate and extract the orders data
        if (responseData.status === 'success' && Array.isArray(responseData.data)) {
            displayOrders(responseData.data); // Pass only the orders array
        } else {
            throw new Error('Invalid orders data format');
        }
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

// Function to edit an order (admin only)
function editOrder(orderId) {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    // Find the row that contains this order
    const allRows = document.querySelectorAll('#orderTable tbody tr');
    let orderNumber = null;
    
    // Search through all rows to find the one with our orderId
    for (const row of allRows) {
        const rowOrderId = row.querySelector('td:first-child').textContent;
        if (rowOrderId == orderId) {
            orderNumber = row.querySelector('td:nth-child(2)').textContent;
            userId = row.querySelector('td:nth-child(5)').textContent;
            orderStatus = row.querySelector('td:nth-child(6)').textContent;
            break;
        }
    }

    if (!orderNumber || orderNumber === 'N/A') {
        alert('Could not find order number for this order');
        return;
    }

    document.getElementById('editOrderStatus').value = orderStatus || 'Ordered';
    document.getElementById('editOrderUserId').value = userId || 'N/A';
    

    // Fetch order details using orderNumber
    fetch(`http://localhost:3000/orders/${orderNumber}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(orderData => {
        if (orderData.status === 'success') {
            const order = orderData.data.order || orderData.data;
            console.log('Fetched order details:', order); // Log the fetched order details
            
            // Populate the modal fields
            document.getElementById('editOrderId').value = order.id;
            document.getElementById('editOrderNumber').value = order.orderNumber || 'N/A';
            
            // Show the modal
            const modal = new bootstrap.Modal(document.getElementById('editOrderModal'));
            modal.show();
        } else {
            throw new Error('Failed to fetch order details');
        }
    })
    .catch(error => {
        console.error('Error fetching order details:', error);
        alert('Failed to fetch order details. Please try again.');
    });
}

// Update the displayOrders function to ensure orderNumber is accessible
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
            <td>
                <button class="btn btn-warning" onclick="editOrder(${order.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteOrder(${order.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// The updateOrder function remains the same as in the previous implementation
function updateOrder() {

    console.log('Update order function called'); // Log the function call

    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    const orderNumber = document.getElementById('editOrderNumber').value;
    const newStatus = document.getElementById('editOrderStatus').value;

    console.log('Updating order:', orderNumber, 'with status:', newStatus); // Log the update attempt

    if (!orderNumber || !newStatus) {
        alert('Order number and status are required');
        return;
    }

    fetch(`http://localhost:3000/orders/${orderNumber}/status`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            status: newStatus
        })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(errData => {
                throw new Error(errData.message || 'Failed to update order');
            });
        }
        return response.json();
    })
    .then(data => {
        if (data.status === 'success') {
            alert('Order updated successfully');
            // Close the modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('editOrderModal'));
            modal.hide();
            // Refresh the orders list
            fetchOrders();
        } else {
            throw new Error(data.message || 'Failed to update order');
        }
    })
    .catch(error => {
        console.error('Error updating order:', error);
        alert(error.message || 'An error occurred while updating the order. Please try again.');
    });
}

function deleteOrder(orderId) {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        alert('No token found. Please log in again.');
        window.location.href = '/login';
        return;
    }

    if (confirm('Are you sure you want to delete this order?')) {
        fetch(`http://localhost:3000/orders/${orderId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        })
        .then(response => {
            console.log('HTTP response:', response); // Log the HTTP response
            if (response.ok) {
                return response.json().catch(() => ({})); // Handle empty JSON response
            } else {
                throw new Error('Failed to delete order: HTTP error ' + response.status);
            }
        })
        .then(data => {
            console.log('Server response:', data); // Log the server response
            if (data.status === 'success' || Object.keys(data).length === 0) {
                alert('Order deleted successfully');
                fetchOrders(); // Refresh the orders list
            } else if (data.error) {
                alert('Failed to delete order: ' + data.error.message);
            } else {
                alert('Order deleted, but the server did not return a success message.');
                fetchOrders(); // Refresh the orders list as a fallback
            }
        })
        .catch(error => {
            console.error('Error deleting order:', error);
            alert('An error occurred while deleting the order. Please try again.');
        });
    }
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