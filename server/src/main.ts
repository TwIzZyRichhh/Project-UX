import express, {type Express} from 'express';

import restaurantRouter from './restaurants/routes.ts';
import userRouter from './users/routes.ts';
import authRouter from './authentication/router.ts';
const app: Express = express();
import cors from 'cors';
import orderRouter from './orders/routes.ts';

app.use(cors());

app.use(express.json());

app.use('/', express.static('server/public'));

app.use('/api/docs', express.static('server/docs'));

app.use('/api/auth', authRouter);
app.use('/api/restaurants', restaurantRouter);
app.use('/api/users', userRouter);
app.use('/api/orders', orderRouter);

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000/');
});
