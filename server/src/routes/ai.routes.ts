import { Router } from 'express';
import { handleAiQuery } from '../controllers/ai.controller';

const router = Router();

router.post('/ai-query', handleAiQuery);

export default router;
