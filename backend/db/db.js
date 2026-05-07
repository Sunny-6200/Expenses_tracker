const mongoose = require('mongoose');
const { seedDefaultAdmin, DEFAULT_ADMIN_EMAIL } = require('../utils/defaultAdmin');

const normalizeMongoUrl = (mongoUrl = '') => {
    try {
        const parsedUrl = new URL(mongoUrl);
        const dbName = parsedUrl.pathname.replace('/', '');

        if (!dbName) {
            return mongoUrl;
        }

        parsedUrl.pathname = `/${dbName.toLowerCase()}`;
        return parsedUrl.toString();
    } catch (error) {
        return mongoUrl;
    }
}

const db = async () => {
    try {
        mongoose.set('strictQuery', false)
        await mongoose.connect(normalizeMongoUrl(process.env.MONGO_URL))
        await seedDefaultAdmin()
        console.log('Db Connected')
        console.log(`Default admin ready: ${DEFAULT_ADMIN_EMAIL}`)
    } catch (error) {
        console.log('DB Connection Error:', error.message);
    }
}

module.exports = {db}
