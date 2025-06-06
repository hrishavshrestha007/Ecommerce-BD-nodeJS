async function addProduct() {
    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        unitPrice: parseFloat(document.getElementById('productUnitPrice').value),
        discount: parseFloat(document.getElementById('productDiscount').value) || 0,
        imgUrl: document.getElementById('productImageUrl').value,
        quantity: parseInt(document.getElementById('productQuantity').value, 10),
        brandId: document.getElementById('productBrand').value,
        categoryId: document.getElementById('productCategory').value,
        isDeleted: document.getElementById('productIsDeleted').checked
    };

    console.log('Product Data:', productData);

    try {
        const token = sessionStorage.getItem('authToken');
        if (!token) {
            alert('No token found. Please log in again.');
            window.location.href = '/login';
            return;
        }

        const response = await fetch('http://localhost:3000/products', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        console.log('Response Status:', response);

        if (!response.ok) {
            const errorDetails = await response.json();
            console.error('Error details:', errorDetails);
            alert(`Failed to add product: ${errorDetails.message || 'Unknown error'}`);
            return;
        }

        const responseData = await response.json();
        console.log('Response Data:', responseData);

        if (responseData.success || responseData.status === 'success') {
            alert('Product added successfully!');
        } else {
            alert(`Failed to add product: ${responseData.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error adding product:', error);
        alert(`Error adding product: ${error.message}`);
    }
}