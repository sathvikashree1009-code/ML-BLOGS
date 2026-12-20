require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const blogRoutes = require('./routes/blogRoutes');
const githubRoutes = require('./routes/githubRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const searchRoutes = require('./routes/searchRoutes');
const skillRoutes = require('./routes/skillRoutes');
const vulnRoutes = require('./routes/vulnRoutes');
const chatRoutes = require('./routes/chatRoutes');
const commentRoutes = require('./routes/commentRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const socialRoutes = require('./routes/socialRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const rssRoutes = require('./routes/rssRoutes');
const digestRoutes = require('./routes/digestRoutes');
const aiRoutes = require('./routes/aiRoutes');
const runRoutes = require('./routes/runRoutes');

connectDB();

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CLIENT_URL may be a comma-separated list (e.g. production + Vercel preview URLs).
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
['http://localhost:5173', 'http://127.0.0.1:5173'].forEach((o) => {
  if (!allowedOrigins.includes(o)) allowedOrigins.push(o);
});

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header = same-origin / curl / server-to-server requests.
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      return callback(null, allowedOrigins.includes(normalized) || allowedOrigins.includes('*'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/skill', skillRoutes);
app.use('/api/vuln', vulnRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/digest', digestRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/run', runRoutes);
app.use('/', rssRoutes);
app.use('/uploads', express.static(require('path').join(__dirname, '..', 'uploads')));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));