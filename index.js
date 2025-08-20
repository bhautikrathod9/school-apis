import express from 'express';
import 'dotenv/config';
import morgan from 'morgan';
import cors from 'cors';
import schoolsRouter from './routes/schools.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', schoolsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});