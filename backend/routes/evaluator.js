// routes/evaluate.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { spawn } = require('child_process');
const { embedText } = require('../utils/embed');
const { cosineSimilarity } = require('../utils/similarity');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/evaluate', upload.single('file'), async (req, res) => {
  const fileBuffer = req.file?.buffer;
  const transcript = req.body?.transcript;

  if (!fileBuffer || !transcript) {
    return res.status(400).json({ error: 'PPTX file and transcript are required.' });
  }

  try {
    const python = spawn('python', ['ppt_extract.py']);
    let extracted = '';
    let errOutput = '';

    python.stdin.write(fileBuffer);
    python.stdin.end();

    python.stdout.on('data', (data) => {
      extracted += data.toString();
    });
    python.stderr.on('data', (data) => {
      errOutput += data.toString();
    });

    python.on('close', async () => {
      if (errOutput) {
        console.error('Python error:', errOutput);
        return res.status(500).json({ error: 'Failed to extract slide text.' });
      }

      const slides = JSON.parse(extracted);
      const slideEmbeddings = [];
      for (const slide of slides) {
        const embedding = await embedText(slide.text);
        slideEmbeddings.push({ id: slide.id, text: slide.text, embedding });
      }

      const transcriptEmbedding = await embedText(transcript);

      const covered = [];
      const missed = [];
      const suggestions = [];
      let totalScore = 0;

      for (const slide of slideEmbeddings) {
        const sim = cosineSimilarity(transcriptEmbedding, slide.embedding);
        totalScore += sim;

        if (sim > 0.7) {
          covered.push(slide.id);
        } else {
          missed.push(slide.id);
          suggestions.push(`Include content from ${slide.id}: ${slide.text.slice(0, 80)}...`);
        }
      }

      const relevanceScore = Number((totalScore / slideEmbeddings.length).toFixed(2));

      res.json({
        relevanceScore,
        coveredSlides: covered,
        missedSlides: missed,
        suggestions
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
