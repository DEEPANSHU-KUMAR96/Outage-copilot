import express from "express";
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';


import { config } from './config/config.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiters.js';


const app = express();
app.use(cookieParser());

if (config.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(morgan('combined'));
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: config.CLIENT_URLS, credentials: true }));
app.use(helmet({
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
}));
app.use(apiLimiter);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);



export default app;