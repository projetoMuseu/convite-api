import { Router } from 'express';
import eventRoutes from './eventRoutes';
import guestRoutes from './guestRoutes';
import publicRoutes from './publicRoutes';
import authRoutes from './authRoutes';

const router = Router();

// Rotas de autenticação
router.use('/auth', authRoutes);

// Rotas administrativas (futuro: protegidas por autenticação)
router.use('/events', eventRoutes);
router.use('/guests', guestRoutes);

// Rotas públicas (sem autenticação)
router.use('/public', publicRoutes);

export default router;