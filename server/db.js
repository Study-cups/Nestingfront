import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'

const db = new Database('./server/data.db')

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    price REAL NOT NULL,
    bedrooms INTEGER NOT NULL,
    bathrooms INTEGER NOT NULL,
    area INTEGER NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    images TEXT NOT NULL,
    description TEXT NOT NULL,
    amenities TEXT NOT NULL,
    agent_name TEXT NOT NULL,
    agent_image TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL
  );
  CREATE TABLE IF NOT EXISTS agents (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    image TEXT NOT NULL,
    linkedin TEXT NOT NULL,
    email TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    image TEXT NOT NULL,
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );
`)

const seedOnce = () => {
  const adminExists = db.prepare('SELECT 1 FROM admin_users WHERE username = ?').get('admin')
  if (!adminExists) {
    const hash = bcrypt.hashSync('admin123', 10)
    db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run('admin', hash)
  }

  const agentCount = db.prepare('SELECT COUNT(*) as c FROM agents').get().c
  if (agentCount === 0) {
    const agents = [
      { id: 1, name: 'Prateek Gupta', title: 'Co-Founder', image: '/images/prateek.png', linkedin: '#', email: 'mailto:pratik.gupta@nestingglobal.com' },
      { id: 3, name: 'Raghvendra Singh', title: 'Co-Founder', image: '/images/Raghvendra.png', linkedin: '#', email: 'mailto:raghvendra.singh@nestingglobal.com' },
      { id: 2, name: 'Vaishali Arora', title: 'Director', image: '/images/Vaishali.png', linkedin: '#', email: 'mailto:vaishali.arora@nestingglobal.com' },
    ]
    const stmt = db.prepare('INSERT INTO agents (id, name, title, image, linkedin, email) VALUES (@id, @name, @title, @image, @linkedin, @email)')
    const tx = db.transaction((rows) => { rows.forEach(r => stmt.run(r)) })
    tx(agents)
  }

  const propCount = db.prepare('SELECT COUNT(*) as c FROM properties').get().c
  if (propCount === 0) {
    const AGENTS = [
      { id: 1, name: 'Prateek Gupta', image: '/images/prateek.png' },
      { id: 3, name: 'Raghvendra Singh', image: '/images/Raghvendra.png' },
      { id: 2, name: 'Vaishali Arora', image: '/images/Vaishali.png' },
    ]
    const PROPERTIES = [
      {
        id: 'p1',
        title: 'Opulent Penthouse in Burj Khalifa',
        location: 'Downtown Dubai',
        price: 35000000,
        bedrooms: 5,
        bathrooms: 6,
        area: 7500,
        type: 'Penthouse',
        status: 'Featured',
        images: ['/property image/dubaiii.jpg','/property image/dubaii.jpg','/property image/dubais.jpg','/property image/pent house.jpg'],
        description: 'Experience unparalleled luxury in this breathtaking penthouse at the iconic Burj Khalifa. Offering 360-degree views of Dubai, this residence is the epitome of high-end living with bespoke interiors and world-class amenities.',
        amenities: ['Private Cinema','Infinity Pool','Smart Home System','24/7 Concierge','Valet Parking','Direct Mall Access'],
        agent: { name: AGENTS[0].name, image: AGENTS[0].image },
        coordinates: { lat: 25.1972, lng: 55.2744 },
      },
      {
        id: 'p2',
        title: 'Signature Villa on The Palm Jumeirah',
        location: 'Palm Jumeirah',
        price: 55000000,
        bedrooms: 6,
        bathrooms: 7,
        area: 12000,
        type: 'Villa',
        status: 'New',
        images: ['/property image/luxury-apartments-for-sale-in-dubai.webp','/property image/dubai flats.jpg','/property image/download.jpg'],
        description: 'A masterpiece of architectural design, this beachfront villa offers a private beach, stunning sea views, and ultimate privacy. Featuring custom Italian furniture, a private gym, and lush landscaped gardens.',
        amenities: ['Private Beach Access','Sea View','Landscaped Garden','Private Gym','Outdoor Kitchen','Maid\'s Room'],
        agent: { name: AGENTS[2].name, image: AGENTS[2].image },
        coordinates: { lat: 25.1111, lng: 55.1396 },
      },
      {
        id: 'p3',
        title: 'Modern Apartment with Marina Views',
        location: 'Dubai Marina',
        price: 5200000,
        bedrooms: 3,
        bathrooms: 4,
        area: 2200,
        type: 'Apartment',
        status: 'For Sale',
        images: ['/property image/dubais.jpg','/property image/dubaii.jpg'],
        description: 'Chic and contemporary apartment in the heart of Dubai Marina. Floor-to-ceiling windows provide spectacular views of the marina and the sea. Located in a prestigious tower with state-of-the-art facilities.',
        amenities: ['Full Marina View','Shared Gym','Infinity Pool','Children\'s Play Area','24/7 Security','Close to Metro'],
        agent: { name: AGENTS[1].name, image: AGENTS[1].image },
        coordinates: { lat: 25.0784, lng: 55.1399 },
      },
    ]
    const stmt = db.prepare('INSERT INTO properties (id,title,location,price,bedrooms,bathrooms,area,type,status,images,description,amenities,agent_name,agent_image,lat,lng) VALUES (@id,@title,@location,@price,@bedrooms,@bathrooms,@area,@type,@status,@images,@description,@amenities,@agent_name,@agent_image,@lat,@lng)')
    const tx = db.transaction((rows) => {
      rows.forEach(p => stmt.run({
        id: p.id,
        title: p.title,
        location: p.location,
        price: p.price,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        area: p.area,
        type: p.type,
        status: p.status,
        images: JSON.stringify(p.images),
        description: p.description,
        amenities: JSON.stringify(p.amenities),
        agent_name: p.agent.name,
        agent_image: p.agent.image,
        lat: p.coordinates.lat,
        lng: p.coordinates.lng,
      }))
    })
    tx(PROPERTIES)
  }

  const tCount = db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c
  if (tCount === 0) {
    const testimonials = [
      { id: 1, name: 'The Al-Futtaim Family', location: 'Dubai, UAE', image: 'https://picsum.photos/seed/client1/150/150', quote: 'Nesting Global found us our dream villa on the Palm. Their professionalism and deep market knowledge are unmatched. The entire process was seamless and luxurious.', rating: 5 },
      { id: 2, name: 'Mr. David Chen', location: 'Shanghai, China', image: 'https://picsum.photos/seed/client2/150/150', quote: "As an international investor, I needed an agency I could trust. Nesting Global's team provided exceptional service, guiding me to a high-yield property in Downtown.", rating: 5 },
      { id: 3, name: 'Sophia Lorenzi', location: 'Milan, Italy', image: 'https://picsum.photos/seed/client3/150/150', quote: 'The attention to detail and personalized service was extraordinary. They understood my aesthetic and found an apartment that felt like home instantly.', rating: 5 },
    ]
    const stmt = db.prepare('INSERT INTO testimonials (id,name,location,image,quote,rating) VALUES (@id,@name,@location,@image,@quote,@rating)')
    const tx = db.transaction((rows) => { rows.forEach(r => stmt.run(r)) })
    tx(testimonials)
  }
}

seedOnce()

export default db

