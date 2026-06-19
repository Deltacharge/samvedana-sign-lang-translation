import express from 'express';
import axios from 'axios';
import FormData from 'form-data';

const router = express.Router();

// Flask Python backend runs on port 5001
const FLASK_URL = 'http://127.0.0.1:5001';

router.post('/', async (req, res) => {
    try {
        if (!req.files || !req.files.image) {
            return res.status(400).json({ error: 'Image file not provided' });
        }

        const { image } = req.files;

        const formData = new FormData();
        formData.append('image', image.data, {
            filename: image.name,
            contentType: image.mimetype,
        });

        const language = req.query.lang || 'en';

        const response = await axios.post(`${FLASK_URL}/predict?lang=${language}`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Accept': 'application/json',
            },
        });

        res.json(response.data);
    } catch (error) {
        console.error('Error during prediction:', error.message);
        res.status(500).json({ error: 'Prediction failed' });
    }
});

export default router;
