const swaggerAutogen = require('swagger-autogen')();

const JSendSuccess = {
    status: 'success',
    data: {}
}

const JSendFail = {
    status: 'fail',
    data: 'Fail message'
}

const JSendError = {
    status: 'error',
    message: 'Error message'
}

const doc = {
    info: {
        title: 'Ecommerce Order API',
        description: 'API documentation for order management'
    },
    host: 'localhost:3000',
    schemes: ['http'],
    consumes: ['application/json'],
    produces: ['application/json'],
    tags: [
        {
            name: 'Orders',
            description: 'Order management endpoints'
        }
    ],
    definitions: {
        Order: {
            id: 1,
            productName: 'Example product',
            quantity: 2,
            price: 19.99,
            orderDate: 'yyyy-mm-dd',
            userId: 1,
            status: 'Pending'
        },
    
        OrderArray: {
            ...JSendSuccess,
            data: [{
                $ref: '#/definitions/Order'
            }]
        },
    
        AddOrderSuccess: {
            ...JSendSuccess,
            data: {
                $ref: '#/definitions/Order'
            }
        },
    
        AccessToken: {
            ...JSendSuccess,
            data: 'Access token'
        },
    
        AddOrder: {
            $productName: 'Example product',
            $quantity: 2,
            $price: 19.99,
            $orderDate: 'yyyy-mm-dd',
            $userId: 1
        },
    
        UpdateOrder: {
            $id: 1,
            $productName: 'Updated product name',
            $quantity: 3,
            $price: 24.99,
            $orderDate: 'yyyy-mm-dd',
            $status: 'Shipped',
            $userId: 1
        },
    
        UpdateOrderSuccess: {
            ...JSendSuccess,
            data: 'Order updated successfully'
        },
    
        LoginSignup: {
            $email: 'Email in correct format',
            $password: 'Password'
        },
    
        User: {
            id: 1,
            email: 'example@address.com'
        },
    
        SignUpSuccessful: {
            ...JSendSuccess,
            data: {
                $ref: '#/definitions/User'
            }
        },
    
        FailMessage: JSendFail,
        ErrorMessage: JSendError
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer'
            }
        }
    }
}

const outputFile = './swagger-output.json';
const endpointsFiles = ['./app.js'];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
    require('./bin/www');
});