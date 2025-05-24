class UserAuthService {
    constructor(db) {
        this.db = db;
        this.Membership = db.Membership;
        this.User = db.User;
    }

    async getAllUsers() {
        try {
            const users = await this.User.findAll();
            return { success: true, data: users };
        } catch (error) {
            return { success: false, message: 'Failed to fetch users' };
        }
    }

    async registerUser(userData) {
        try {
            const user = await this.User.create(userData);
            return { success: true, data: user };
        } catch (error) {
            console.error('User registration error:', error);
            return { success: false, message: 'User registration failed' };
        }
    }

    // Update user's membership based on total purchases
    async updateUserMembership(userId) {
        try {
            const user = await this.User.findByPk(userId, {
                include: [{ model: this.db.Order }]
            });

            if (!user) {
                return { success: false, message: 'User not found' };
            }

            // Calculate total items purchased
            const totalItems = user.Orders.reduce((sum, order) => {
                return sum + order.items.reduce((orderSum, item) => orderSum + item.quantity, 0);
            }, 0);

            // Find appropriate membership level
            const membership = await this.Membership.findOne({
                where: {
                    minItems: { [this.db.Sequelize.Op.lte]: totalItems }
                },
                order: [['minItems', 'DESC']]
            });

            if (membership && user.membershipId !== membership.id) {
                await user.update({ membershipId: membership.id });
                return {
                    success: true,
                    data: {
                        newLevel: membership.level,
                        discountPercent: membership.discountPercent
                    }
                };
            }

            return { success: true, data: { noChange: true } };
        } catch (error) {
            console.error('Membership update error:', error);
            return { success: false, message: 'Failed to update membership' };
        }
    }
}

module.exports = UserAuthService;