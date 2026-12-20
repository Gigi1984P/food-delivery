import { Router } from 'express';

const router = Router();

// GET /api/orders
router.get('/', (_req, res) => {
  res.json({ message: 'Bestellungen API – Platzhalter' });
});

// POST /api/orders
router.post('/', (_req, res) => {
  res.status(201).json({ message: 'Bestellung erstellt – Platzhalter' });
});

export default router;
