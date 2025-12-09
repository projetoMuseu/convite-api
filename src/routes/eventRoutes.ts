import { Router } from 'express';
import { EventController } from '../controllers/EventController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { EventService } from '../services/EventService';

const router = Router();
const eventController = new EventController();

router.use(authMiddleware);

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Criar novo evento
 *     tags: [Events]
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
 *               - date
 *               - time
 *               - location
 *               - slug
 *             properties:
 *               name:
 *                 type: string
 *                 example: Aniversário do João
 *               description:
 *                 type: string
 *                 example: Festa de aniversário de 30 anos
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: 2025-12-25T18:00:00Z
 *               time:
 *                 type: string
 *                 example: "18:00"
 *               location:
 *                 type: string
 *                 example: Salão de Festas XYZ
 *               slug:
 *                 type: string
 *                 example: aniversario-joao-2025
 *     responses:
 *       201:
 *         description: Evento criado com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
router.post('/', eventController.create);

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: Listar todos os eventos do usuário autenticado
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de eventos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *                 count:
 *                   type: integer
 */
router.get('/', eventController.getAll);

/**
 * @swagger
 * /api/events/{id}:
 *   get:
 *     summary: Buscar evento por ID
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Evento encontrado
 *       404:
 *         description: Evento não encontrado
 */
router.get('/:id', eventController.getById);

/**
 * @swagger
 * /api/events/{id}/cancel:
 *   patch:
 *     summary: Cancelar evento
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Evento cancelado com sucesso
 *       400:
 *         description: Não é possível cancelar este evento
 */
router.patch('/:id/cancel', async (req, res) => {
  try {
    const eventService = new EventService();
    const { id } = req.params;
    
    const event = await eventService.cancelEvent(id);
    
    return res.status(200).json({
      success: true,
      data: event,
      message: 'Evento cancelado com sucesso',
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Erro ao cancelar evento',
    });
  }
});

router.get('/slug/:slug', eventController.getBySlug);
router.put('/:id', eventController.update);
router.delete('/:id', eventController.delete);

export default router;