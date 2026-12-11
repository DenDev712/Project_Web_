import { Router } from 'express';
import { readAll } from '../store.js';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        res.json(await readAll('messages'));
    } catch (err) {
        next(err);
    }
});

export default router;
