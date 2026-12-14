import mongoose from 'mongoose';

export const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in the environment variables.');
        }

        mongoose.connection.on('disconnected', () =>
            console.log('MongoDB disconnected, driver will retry')
        );
        mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 10,
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection failed:");
        console.error(error.stack || error);
        process.exit(1);
    }
};