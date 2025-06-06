const bcrypt = require('bcrypt');

class UserService {
    constructor(db) {
        this.db = db
        this.users = db.User
    }

    async create(data) { // Create a new user
        return this.users.create(data) // Assuming data is an object with user details
    }

    async getAllUsers() {
        try {
            const users = await this.users.findAll({
                attributes: ['id', 'username', 'firstname', 'lastname', 'email', 'address', 'phone', 'roleId', 'membershipId', 'createdAt'],
                order: [['createdAt', 'DESC']]
            });
    
            return {
                success: true,
                data: users
            };
        } catch (error) {
            console.error('UserService Error:', error);
            return {
                success: false,
                message: 'Failed to fetch users'
            };
        }
    }

    async getUser(username, password, isEmail) {
        let user = null;
        if (isEmail) {
            // If isEmail is true, search by email instead of username
            user = await this.users.findOne({ where: { email: username } });
        } else {
            // If isEmail is false, search by username
            user = await this.users.findOne({ where: { username } });
        }

        if (!user) {
            // Throw an error or return a meaningful response
            throw new Error('User not found.');
        }

        const encryptedPasswordString = user.encryptedPassword.toString();
        // Validate the password
        const isPasswordValid = bcrypt.compareSync(password, encryptedPasswordString);
        if (!isPasswordValid) {
            throw new Error('Invalid password.');
        }

        return user ? user.toJSON() : null;
    }

    async updateUser(userId, data) {
        try {
            const user = await this.users.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }
    
            // Update user details
            await user.update(data);
            return { success: true, data: user };
        } catch (error) {
            console.error('Error updating user:', error);
            return { success: false, message: error.message };
        }
    }

    async getUserById(userId) {
        try {
            const user = await this.users.findByPk(userId, {
                attributes: ['id', 'username', 'firstname', 'lastname', 'email', 'address', 'phone', 'roleId', 'membershipId']
            });
            if (!user) {
                throw new Error('User not found');
            }
            return { success: true, data: user };
        } catch (error) {
            console.error('Error fetching user:', error);
            return { success: false, message: error.message };
        }
    }
}


// Fetch all users export the UserService class
module.exports = UserService