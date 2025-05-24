// tokenStorage.js
class TokenStorage {
    constructor() {
        this.activeTokens = new Set();
    }

    add(token) {
        this.activeTokens.add(token);
    }

    has(token) {
        return this.activeTokens.has(token);
    }

    remove(token) {
        this.activeTokens.delete(token);
    }

    clear() {
        this.activeTokens.clear();
    }
}

module.exports = new TokenStorage();