import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { purchaseOrderRoutes } from './routes/purchaseOrders.js';
import { swaggerSpec } from './swagger.js';

const app = express();

app.use(express.json());

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec),
);

app.use('/api/purchase-orders', purchaseOrderRoutes);

export { app };
