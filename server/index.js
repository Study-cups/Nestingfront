import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import db from './db.js'

const app = express()
app.use(express.json())
app.use(cors({ origin: true }))

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'

const authMiddleware = (req, res, next) => {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return res.status(401).json({ error: 'unauthorized' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch {
    res.status(401).json({ error: 'unauthorized' })
  }
}

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) return res.status(400).json({ error: 'invalid' })
  const row = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username)
  if (!row) return res.status(401).json({ error: 'unauthorized' })
  const ok = bcrypt.compareSync(password, row.password_hash)
  if (!ok) return res.status(401).json({ error: 'unauthorized' })
  const token = jwt.sign({ sub: row.id, username }, JWT_SECRET, { expiresIn: '2h' })
  res.json({ token })
})

app.get('/api/agents', (req, res) => {
  const agents = db.prepare('SELECT * FROM agents ORDER BY id').all()
  res.json(agents)
})

app.get('/api/testimonials', (req, res) => {
  const rows = db.prepare('SELECT * FROM testimonials ORDER BY id').all()
  res.json(rows)
})

app.get('/api/properties', (req, res) => {
  const rows = db.prepare('SELECT * FROM properties').all()
  const mapped = rows.map(r => ({
    id: r.id,
    title: r.title,
    location: r.location,
    price: r.price,
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms,
    area: r.area,
    type: r.type,
    status: r.status,
    images: JSON.parse(r.images),
    description: r.description,
    amenities: JSON.parse(r.amenities),
    agent: { name: r.agent_name, image: r.agent_image },
    coordinates: { lat: r.lat, lng: r.lng },
  }))
  res.json(mapped)
})

app.post('/api/properties', authMiddleware, (req, res) => {
  const p = req.body
  if (!p || !p.id) return res.status(400).json({ error: 'invalid' })
  const stmt = db.prepare('INSERT INTO properties (id,title,location,price,bedrooms,bathrooms,area,type,status,images,description,amenities,agent_name,agent_image,lat,lng) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
  stmt.run(p.id,p.title,p.location,p.price,p.bedrooms,p.bathrooms,p.area,p.type,p.status,JSON.stringify(p.images||[]),p.description,JSON.stringify(p.amenities||[]),p.agent?.name||'',p.agent?.image||'',p.coordinates?.lat||0,p.coordinates?.lng||0)
  res.status(201).json({ ok: true })
})

app.put('/api/properties/:id', authMiddleware, (req, res) => {
  const id = req.params.id
  const p = req.body
  const stmt = db.prepare('UPDATE properties SET title=?,location=?,price=?,bedrooms=?,bathrooms=?,area=?,type=?,status=?,images=?,description=?,amenities=?,agent_name=?,agent_image=?,lat=?,lng=? WHERE id=?')
  stmt.run(p.title,p.location,p.price,p.bedrooms,p.bathrooms,p.area,p.type,p.status,JSON.stringify(p.images||[]),p.description,JSON.stringify(p.amenities||[]),p.agent?.name||'',p.agent?.image||'',p.coordinates?.lat||0,p.coordinates?.lng||0,id)
  res.json({ ok: true })
})

app.delete('/api/properties/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM properties WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

app.post('/api/upload', authMiddleware, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: 'invalid_file' })
    const f = req.file
    if (!f) return res.status(400).json({ error: 'no_file' })
    res.status(201).json({ url: `/uploads/${f.filename}` })
  })
})

app.post('/api/applications', (req, res) => {
  const { name, email, phone } = req.body || {}
  if (!name || !email || !phone) return res.status(400).json({ error: 'invalid' })
  const created = new Date().toISOString()
  db.prepare('INSERT INTO applications (name,email,phone,created_at) VALUES (?,?,?,?)').run(name,email,phone,created)
  res.status(201).json({ ok: true })
})

app.post('/api/inquiries', (req, res) => {
  const { name, email, phone, message } = req.body || {}
  if (!name || !email || !phone || !message) return res.status(400).json({ error: 'invalid' })
  const created = new Date().toISOString()
  db.prepare('INSERT INTO inquiries (name,email,phone,message,created_at) VALUES (?,?,?,?,?)').run(name,email,phone,message,created)
  res.status(201).json({ ok: true })
})

app.get('/api/inquiries', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT id, name, email, phone, message, created_at FROM inquiries
    UNION ALL
    SELECT id, name, email, phone, 'Apply Now' as message, created_at FROM applications
    ORDER BY created_at DESC
  `).all()
  res.json(rows)
})

app.get('/api/inquiries/export', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT name, email, phone, message, created_at FROM inquiries
    UNION ALL
    SELECT name, email, phone, 'Apply Now' as message, created_at FROM applications
    ORDER BY created_at DESC
  `).all()
  const header = ['Name','Email','Phone','Message','Date']
  const escape = (v) => {
    const s = String(v ?? '')
    return '"' + s.replace(/"/g, '""') + '"'
  }
  const lines = [header.join(',')]
  rows.forEach(r => {
    lines.push([r.name, r.email, r.phone, r.message, r.created_at].map(escape).join(','))
  })
  const csv = lines.join('\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="inquiries.csv"')
  res.status(200).send(csv)
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {})

export default app
const uploadsDir = path.resolve('server', 'uploads')
fs.mkdirSync(uploadsDir, { recursive: true })
app.use('/uploads', express.static(uploadsDir))

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase()
      const name = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, '_')
      cb(null, `${name}_${Date.now()}${ext}`)
    }
  }),
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/jpg'].includes(file.mimetype)
    cb(ok ? null : new Error('only-jpg'), ok)
  },
  limits: { fileSize: 5 * 1024 * 1024 }
})
