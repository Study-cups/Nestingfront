import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'nesting_global',
  port: Number(process.env.MYSQL_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function initSchema() {
  const conn = await pool.getConnection()
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS properties (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        price DECIMAL(15,2) NOT NULL,
        bedrooms INT NOT NULL,
        bathrooms INT NOT NULL,
        area INT NOT NULL,
        type VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL,
        images TEXT NOT NULL,
        description TEXT NOT NULL,
        amenities TEXT NOT NULL,
        agent_name VARCHAR(255) NOT NULL,
        agent_image VARCHAR(255) NOT NULL,
        lat DECIMAL(10,7) NOT NULL,
        lng DECIMAL(10,7) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS agents (
        id INT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        image VARCHAR(255) NOT NULL,
        linkedin VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS testimonials (
        id INT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        image VARCHAR(255) NOT NULL,
        quote TEXT NOT NULL,
        rating INT NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `)

    const [admin] = await conn.query('SELECT 1 FROM admin_users WHERE username = ?', ['admin'])
    if (admin.length === 0) {
      const hash = bcrypt.hashSync('admin123', 10)
      await conn.query('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', ['admin', hash])
    }

    const [agentsCountRows] = await conn.query('SELECT COUNT(*) AS c FROM agents')
    const agentsCount = agentsCountRows[0]?.c || 0
    if (agentsCount === 0) {
      const agents = [
        { id: 1, name: 'Prateek Gupta', title: 'Co-Founder', image: '/images/prateek.png', linkedin: '#', email: 'mailto:pratik.gupta@nestingglobal.com' },
        { id: 3, name: 'Raghvendra Singh', title: 'Co-Founder', image: '/images/Raghvendra.png', linkedin: '#', email: 'mailto:raghvendra.singh@nestingglobal.com' },
        { id: 2, name: 'Vaishali Arora', title: 'Director', image: '/images/Vaishali.png', linkedin: '#', email: 'mailto:vaishali.arora@nestingglobal.com' },
      ]
      for (const a of agents) {
        await conn.query('INSERT INTO agents (id, name, title, image, linkedin, email) VALUES (?, ?, ?, ?, ?, ?)', [a.id, a.name, a.title, a.image, a.linkedin, a.email])
      }
    }

    const [tCountRows] = await conn.query('SELECT COUNT(*) AS c FROM testimonials')
    const tCount = tCountRows[0]?.c || 0
    if (tCount === 0) {
      const testimonials = [
        { id: 1, name: 'The Al-Futtaim Family', location: 'Dubai, UAE', image: 'https://picsum.photos/seed/client1/150/150', quote: 'Nesting Global found us our dream villa on the Palm. Their professionalism and deep market knowledge are unmatched. The entire process was seamless and luxurious.', rating: 5 },
        { id: 2, name: 'Mr. David Chen', location: 'Shanghai, China', image: 'https://picsum.photos/seed/client2/150/150', quote: "As an international investor, I needed an agency I could trust. Nesting Global's team provided exceptional service, guiding me to a high-yield property in Downtown.", rating: 5 },
        { id: 3, name: 'Sophia Lorenzi', location: 'Milan, Italy', image: 'https://picsum.photos/seed/client3/150/150', quote: 'The attention to detail and personalized service was extraordinary. They understood my aesthetic and found an apartment that felt like home instantly.', rating: 5 },
      ]
      for (const t of testimonials) {
        await conn.query('INSERT INTO testimonials (id, name, location, image, quote, rating) VALUES (?, ?, ?, ?, ?, ?)', [t.id, t.name, t.location, t.image, t.quote, t.rating])
      }
    }

    const [pCountRows] = await conn.query('SELECT COUNT(*) AS c FROM properties')
    const pCount = pCountRows[0]?.c || 0
    if (pCount === 0) {
      const props = [
        {
          id: 'p1', title: 'Opulent Penthouse in Burj Khalifa', location: 'Downtown Dubai', price: 35000000, bedrooms: 5, bathrooms: 6, area: 7500, type: 'Penthouse', status: 'Featured',
          images: ['/property image/dubaiii.jpg','/property image/dubaii.jpg','/property image/dubais.jpg','/property image/pent house.jpg'],
          description: 'Experience unparalleled luxury in this breathtaking penthouse at the iconic Burj Khalifa. Offering 360-degree views of Dubai, this residence is the epitome of high-end living with bespoke interiors and world-class amenities.',
          amenities: ['Private Cinema','Infinity Pool','Smart Home System','24/7 Concierge','Valet Parking','Direct Mall Access'],
          agent_name: 'Prateek Gupta', agent_image: '/images/prateek.png', lat: 25.1972, lng: 55.2744,
        },
        {
          id: 'p2', title: 'Signature Villa on The Palm Jumeirah', location: 'Palm Jumeirah', price: 55000000, bedrooms: 6, bathrooms: 7, area: 12000, type: 'Villa', status: 'New',
          images: ['/property image/luxury-apartments-for-sale-in-dubai.webp','/property image/dubai flats.jpg','/property image/download.jpg'],
          description: 'A masterpiece of architectural design, this beachfront villa offers a private beach, stunning sea views, and ultimate privacy. Featuring custom Italian furniture, a private gym, and lush landscaped gardens.',
          amenities: ['Private Beach Access','Sea View','Landscaped Garden','Private Gym','Outdoor Kitchen','Maid\'s Room'],
          agent_name: 'Vaishali Arora', agent_image: '/images/Vaishali.png', lat: 25.1111, lng: 55.1396,
        },
        {
          id: 'p3', title: 'Modern Apartment with Marina Views', location: 'Dubai Marina', price: 5200000, bedrooms: 3, bathrooms: 4, area: 2200, type: 'Apartment', status: 'For Sale',
          images: ['/property image/dubais.jpg','/property image/dubaii.jpg'],
          description: 'Chic and contemporary apartment in the heart of Dubai Marina. Floor-to-ceiling windows provide spectacular views of the marina and the sea. Located in a prestigious tower with state-of-the-art facilities.',
          amenities: ['Full Marina View','Shared Gym','Infinity Pool','Children\'s Play Area','24/7 Security','Close to Metro'],
          agent_name: 'Raghvendra Singh', agent_image: '/images/Raghvendra.png', lat: 25.0784, lng: 55.1399,
        },
      ]
      for (const p of props) {
        await conn.query(
          'INSERT INTO properties (id,title,location,price,bedrooms,bathrooms,area,type,status,images,description,amenities,agent_name,agent_image,lat,lng) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [p.id,p.title,p.location,p.price,p.bedrooms,p.bathrooms,p.area,p.type,p.status,JSON.stringify(p.images),p.description,JSON.stringify(p.amenities),p.agent_name,p.agent_image,p.lat,p.lng]
        )
      }
    }
  } finally {
    conn.release()
  }
}

export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params)
  return rows
}

export default { pool, query, initSchema }