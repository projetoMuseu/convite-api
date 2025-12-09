import { Router } from 'express';
import { GuestController } from '../controllers/GuestController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const guestController = new GuestController();

router.use(authMiddleware);

/**
 * @swagger
 * /api/guests:
 *   post:
 *     summary: Criar novo convidado
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - eventId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Maria Santos
 *               email:
 *                 type: string
 *                 format: email
 *                 example: maria@example.com
 *               phone:
 *                 type: string
 *                 example: "11999999999"
 *               eventId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Convidado criado com sucesso (código único gerado automaticamente)
 *       400:
 *         description: Erro de validação
 */
router.post('/', guestController.create);

/**
 * @swagger
 * /api/guests:
 *   get:
 *     summary: Listar convidados de um evento
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista de convidados
 */
router.get('/', guestController.getAll);

/**
 * @swagger
 * /api/guests/qrcode/{code}:
 *   get:
 *     summary: Gerar QR Code para convidado confirmado
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *           example: XLR8
 *     responses:
 *       200:
 *         description: QR Code gerado (base64)
 *       400:
 *         description: Convidado não confirmou presença
 */
router.get('/qrcode/:code', guestController.generateQRCode);

router.get('/:id', guestController.getById);
router.get('/code/:code', guestController.getByCode);
router.put('/:id', guestController.update);
router.delete('/:id', guestController.delete);
router.post('/confirm', guestController.confirmPresence);
router.post('/decline', guestController.declinePresence);
router.post('/companion/add', guestController.addCompanion);
router.post('/companion/remove', guestController.removeCompanion);
router.post('/qrcode/validate', guestController.validateQRCode);
router.post('/checkin', guestController.checkIn);

export default router;