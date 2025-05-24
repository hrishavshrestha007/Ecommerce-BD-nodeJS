class MembershipService {
    constructor(db) {
        this.db = db;
        this.Membership = db.Membership;
        this.User = db.User;
    }

    // Get all membership levels (Admin)
    async getAll() {
        try {
            const memberships = await this.Membership.findAll();
            return { success: true, data: memberships };
        } catch (error) {
            return { success: false, message: 'Failed to fetch memberships' };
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

module.exports = MembershipService;