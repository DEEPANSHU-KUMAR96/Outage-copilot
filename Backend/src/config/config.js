import 'dotenv/config';

if(!process.env.PORT){
    throw new Error('PORT is not defined in the environment variables');
}

if(!process.env.MONGO_URI){
    throw new Error('MONGO_URI is not defined in the environment variables');
}

if(!process.env.CLIENT_URL){
    throw new Error('CLIENT_URL is not defined in the environment variables');
}




export const config ={
    PORT: process.env.PORT || 8000,
    MONGO_URI: process.env.MONGO_URI,
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    NODE_ENV: process.env.NODE_ENV || 'development'

}