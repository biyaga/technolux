import 'dotenv/config';
import compression from 'compression';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  formatTelegramLeadHtml,
  normalizeTelegramChatId,
  normalizeTelegramUsername,
} from './src/lib/telegram.ts';
import { formatUzs } from './src/lib/pricing.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const ADMIN_EMAILS = ['biyaga2221@gmail.com', 'technoluxnukus@gmail.com'];
const UPLOADS_DIR = process.env.UPLOADS_DIR?.trim()
  ? path.resolve(process.env.UPLOADS_DIR.trim())
  : path.resolve(__dirname, 'public', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function getFirebaseApiKey(): string | null {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
    return typeof raw.apiKey === 'string' && raw.apiKey.length > 0 ? raw.apiKey : null;
  } catch {
    return null;
  }
}

async function verifyAdminRequest(req: express.Request): Promise<{ ok: boolean; email?: string; error?: string }> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, error: 'Missing Authorization Bearer token.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, error: 'Invalid ID token.' };
  }
  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    return { ok: false, error: 'Firebase configuration is missing on server.' };
  }
  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) {
      return { ok: false, error: 'Unable to verify admin session token.' };
    }
    const payload = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const account = payload.users?.[0];
    if (!account || !account.emailVerified) {
      return { ok: false, error: 'Verified Google account required.' };
    }
    if (!account.email || !ADMIN_EMAILS.includes(account.email.toLowerCase())) {
      return { ok: false, error: 'Forbidden: account is not authorized as store administrator.' };
    }
    return { ok: true, email: account.email };
  } catch {
    return { ok: false, error: 'Token verification service unavailable.' };
  }
}

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

const UploadImageSchema = z.object({
  dataUrl: z.string().min(32).max(7_500_000),
});

const LeadPayloadSchema = z.object({
  product_id: z.string().min(1).max(128),
  product_name: z.string().min(1).max(160),
  customer_name: z.string().min(2).max(100),
  phone: z.string().min(7).max(32),
  telegram_handle: z.string().max(64).optional().default(''),
  lang: z.enum(['kaa', 'kaa-cyrl', 'ru', 'uz']).optional().default('kaa'),
  page_url: z.string().max(400).optional().default(''),
  utm_source: z.string().max(120).optional().default(''),
  utm_campaign: z.string().max(120).optional().default(''),
  utm_term: z.string().max(120).optional().default(''),
  gclid: z.string().max(180).optional().default(''),
  estimated_uzs: z.number().finite().nonnegative().max(10_000_000_000).optional().default(0),
  base_price_usd: z.number().finite().nonnegative().max(50_000).optional().default(0),
});

async function startServer() {
  const app = express();
  app.use(compression());

  // Serve uploaded product photos immediately in both dev and prod
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', dotfiles: 'ignore' }));

  app.post('/api/upload-image', express.json({ limit: '8mb' }), async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(401).json({ ok: false, error: authCheck.error || 'Unauthorized.' });
      return;
    }

    const parsed = UploadImageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: 'Invalid image upload payload.' });
      return;
    }

    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
      parsed.data.dataUrl
    );
    if (!match) {
      res.status(400).json({ ok: false, error: 'Only JPG, PNG, and WebP images are supported.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length < 100 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ ok: false, error: 'Image size must be between 100 bytes and 5 MB.' });
      return;
    }

    const detectedExt = detectImageExtension(buffer);
    if (!detectedExt) {
      res.status(400).json({ ok: false, error: 'Uploaded file does not match a valid image format.' });
      return;
    }

    const filename = `prod-${crypto.randomUUID()}.${detectedExt}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ ok: false, error: 'Invalid destination path.' });
      return;
    }

    try {
      await fs.promises.writeFile(targetPath, buffer);
      res.status(201).json({
        ok: true,
        url: `/uploads/${filename}`,
        filename,
        bytes: buffer.length,
      });
    } catch (err) {
      console.error('Failed to save uploaded image:', err);
      res.status(500).json({ ok: false, error: 'Unable to save image file.' });
    }
  });

  app.delete('/api/upload-image/:filename', async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(401).json({ ok: false, error: authCheck.error || 'Unauthorized.' });
      return;
    }

    const filename = req.params.filename || '';
    if (!/^prod-[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) {
      res.status(400).json({ ok: false, error: 'Invalid image filename.' });
      return;
    }

    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ ok: false, error: 'Invalid file path.' });
      return;
    }

    try {
      if (fs.existsSync(targetPath)) {
        await fs.promises.unlink(targetPath);
      }
      res.json({ ok: true });
    } catch (err) {
      console.error('Failed to delete uploaded image:', err);
      res.status(500).json({ ok: false, error: 'Unable to remove image file.' });
    }
  });

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, uploadsReady: fs.existsSync(UPLOADS_DIR) });
  });

  app.get('/api/config/public', (_req, res) => {
    const storeUsername = normalizeTelegramUsername(
      process.env.TELEGRAM_STORE_USERNAME || 'technolux_admin'
    );
    const telegramAlertsConfigured = Boolean(
      process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
    );
    res.json({
      storeUsername,
      telegramAlertsConfigured,
    });
  });

  app.post('/api/lead', async (req, res) => {
    const parsed = LeadPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Please provide a valid name and phone number.',
      });
      return;
    }

    const data = parsed.data;
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = normalizeTelegramChatId(process.env.TELEGRAM_CHAT_ID || '');
    let telegramSent = false;

    if (botToken && chatId) {
      try {
        const html = formatTelegramLeadHtml({
          productName: data.product_name,
          customerName: data.customer_name,
          phone: data.phone,
          telegramHandle: data.telegram_handle,
          lang: data.lang,
          estimatedUzsFormatted: formatUzs(data.estimated_uzs, data.lang),
          basePriceUsd: data.base_price_usd,
          pageUrl: data.page_url,
          utm_source: data.utm_source,
          utm_campaign: data.utm_campaign,
          utm_term: data.utm_term,
          gclid: data.gclid,
        });

        const tgResponse = await fetch(
          `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: html,
              parse_mode: 'HTML',
              disable_web_page_preview: true,
            }),
          }
        );

        telegramSent = tgResponse.ok;
        if (!tgResponse.ok) {
          console.error('Telegram API responded with status:', tgResponse.status);
        }
      } catch (err) {
        console.error('Telegram alert delivery error:', err instanceof Error ? err.message : err);
      }
    }

    res.status(200).json({
      ok: true,
      telegramSent,
      storeUsername: normalizeTelegramUsername(
        process.env.TELEGRAM_STORE_USERNAME || 'technolux_admin'
      ),
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '30d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.use((_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TechnoLux server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
