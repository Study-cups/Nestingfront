import React, { useEffect, useState } from 'react'
import { Property, Inquiry } from '../../types'

const AdminPage: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('adm_token'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [properties, setProperties] = useState<Property[]>([])
  const [editing, setEditing] = useState<Property | null>(null)
  const [status, setStatus] = useState<'idle'|'loading'|'error'>('idle')
  const [inquiries, setInquiries] = useState<Inquiry[]>([])

  const load = async () => {
    const res = await fetch('/api/properties')
    if (res.ok) setProperties(await res.json())
  }

  useEffect(() => { load() }, [])

  const loadInquiries = async () => {
    const headers: Record<string,string> = {}
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch('/api/inquiries', { headers })
    if (res.ok) setInquiries(await res.json())
  }
  useEffect(() => { if (token) loadInquiries() }, [token])

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
    if (res.ok) {
      const data = await res.json()
      localStorage.setItem('adm_token', data.token)
      setToken(data.token)
    } else {
      setStatus('error')
    }
  }

  const saveProperty = async (p: Property) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = `Bearer ${token}`
    const exists = properties.find(x => x.id === p.id)
    const url = exists ? `/api/properties/${p.id}` : '/api/properties'
    const method = exists ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers, body: JSON.stringify(p) })
    if (res.ok) { setEditing(null); load() } else { setStatus('error') }
  }

  const removeProperty = async (id: string) => {
    const headers: Record<string, string> = {}
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`/api/properties/${id}`, { method: 'DELETE', headers })
    if (res.ok) load()
  }

  if (!token) {
    return (
      <div className="bg-cream pt-28 pb-24">
        <div className="container mx-auto px-6 max-w-md">
          <h1 className="text-4xl font-serif font-semibold text-charcoal mb-6">Admin Login</h1>
          <form onSubmit={login} className="space-y-4 bg-white p-6 rounded-lg shadow-elegant">
            <div>
              <label className="text-sm font-sans font-semibold text-charcoal block mb-2">Username</label>
              <input value={username} onChange={e=>setUsername(e.target.value)} className="w-full px-4 py-3 text-sm border border-beige-border rounded-md focus:outline-none focus:ring-2 focus:ring-champagne-gold"/>
            </div>
            <div>
              <label className="text-sm font-sans font-semibold text-charcoal block mb-2">Password</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full px-4 py-3 text-sm border border-beige-border rounded-md focus:outline-none focus:ring-2 focus:ring-champagne-gold"/>
            </div>
            <button className="w-full bg-teal-accent text-white font-sans font-semibold py-3 rounded-md">Login</button>
            {status==='error' && <p className="text-red-600 text-sm mt-2">Login failed</p>}
          </form>
        </div>
      </div>
    )
  }

  const [form, setForm] = useState<Property>(() => ({
    id: '', title: '', location: '', price: 0, bedrooms: 0, bathrooms: 0, area: 0, type: 'Apartment', status: 'For Sale', images: [], description: '', amenities: [], agent: { name: '', image: '' }, coordinates: { lat: 0, lng: 0 }
  }))

  useEffect(() => { if (editing) setForm(editing) }, [editing])

  const updateForm = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }))

  return (
    <div className="bg-cream pt-28 pb-24">
      <div className="container mx-auto px-6">
        <h1 className="text-5xl font-serif font-semibold text-charcoal mb-4">Dashboard</h1>
        <p className="text-warm-gray mb-8">Inquiries: {inquiries.length} • Properties: {properties.length}</p>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-12 bg-white p-6 rounded-lg shadow-elegant">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-serif font-semibold">Inquiries</h2>
              <div className="flex items-center gap-3">
                <button onClick={loadInquiries} className="px-3 py-1 rounded bg-gray-200">Refresh</button>
                <button
                  onClick={async () => {
                    const headers: Record<string,string> = {}
                    if (token) headers.Authorization = `Bearer ${token}`
                    const res = await fetch('/api/inquiries/export', { headers })
                    if (!res.ok) return
                    const blob = await res.blob()
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = 'inquiries.csv'
                    document.body.appendChild(a)
                    a.click()
                    a.remove()
                    URL.revokeObjectURL(url)
                  }}
                  className="px-3 py-1 rounded bg-champagne-gold text-white"
                >Export CSV</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2">Name</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Phone</th>
                    <th className="p-2">Message</th>
                    <th className="p-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map(i => (
                    <tr key={i.id} className="border-t border-beige-border">
                      <td className="p-2">{i.name}</td>
                      <td className="p-2">{i.email}</td>
                      <td className="p-2">{i.phone}</td>
                      <td className="p-2">{i.message}</td>
                      <td className="p-2">{new Date(i.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                  {inquiries.length === 0 && (
                    <tr><td className="p-2" colSpan={5}>No inquiries</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="lg:col-span-7 bg-white p-6 rounded-lg shadow-elegant">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-serif font-semibold">Properties</h2>
              <button onClick={load} className="px-3 py-1 rounded bg-gray-200">Refresh</button>
            </div>
            <table className="w-full text-sm">
              <thead><tr className="text-left"><th className="p-2">ID</th><th className="p-2">Title</th><th className="p-2">Price</th><th className="p-2">Actions</th></tr></thead>
              <tbody>
                {properties.map(p => (
                  <tr key={p.id} className="border-t border-beige-border">
                    <td className="p-2">{p.id}</td>
                    <td className="p-2">{p.title}</td>
                    <td className="p-2">AED {p.price.toLocaleString()}</td>
                    <td className="p-2 space-x-2">
                      <button onClick={()=>setEditing(p)} className="px-3 py-1 rounded bg-champagne-gold text-white">Edit</button>
                      <button onClick={()=>removeProperty(p.id)} className="px-3 py-1 rounded bg-red-600 text-white">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="lg:col-span-5 bg-white p-6 rounded-lg shadow-elegant">
            <h3 className="text-xl font-serif font-semibold mb-4">{editing ? 'Edit Property' : 'Create Property'}</h3>
            <div className="space-y-3">
              <input placeholder="ID" value={form.id} onChange={e=>updateForm('id', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <input placeholder="Title" value={form.title} onChange={e=>updateForm('title', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <input placeholder="Location" value={form.location} onChange={e=>updateForm('location', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <input type="number" placeholder="Price" value={form.price} onChange={e=>updateForm('price', Number(e.target.value))} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Bedrooms" value={form.bedrooms} onChange={e=>updateForm('bedrooms', Number(e.target.value))} className="w-full px-4 py-2 border border-beige-border rounded"/>
                <input type="number" placeholder="Bathrooms" value={form.bathrooms} onChange={e=>updateForm('bathrooms', Number(e.target.value))} className="w-full px-4 py-2 border border-beige-border rounded"/>
              </div>
              <input type="number" placeholder="Area" value={form.area} onChange={e=>updateForm('area', Number(e.target.value))} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.type} onChange={e=>updateForm('type', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded">
                  <option>Apartment</option><option>Villa</option><option>Penthouse</option><option>Commercial</option><option>Off-Plan</option>
                </select>
                <select value={form.status} onChange={e=>updateForm('status', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded">
                  <option>Featured</option><option>New</option><option>For Sale</option>
                </select>
              </div>
              <textarea placeholder="Description" value={form.description} onChange={e=>updateForm('description', e.target.value)} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <input placeholder="Amenities (comma-separated)" value={form.amenities.join(', ')} onChange={e=>updateForm('amenities', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <input placeholder="Image URLs (comma-separated)" value={form.images.join(', ')} onChange={e=>updateForm('images', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))} className="w-full px-4 py-2 border border-beige-border rounded"/>
              <div className="flex items-center gap-3">
                <input type="file" accept="image/jpeg" onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const headers: Record<string,string> = {}
                  if (token) headers.Authorization = `Bearer ${token}`
                  const fd = new FormData()
                  fd.append('file', file)
                  const res = await fetch('/api/upload', { method: 'POST', headers, body: fd as any })
                  if (res.ok) {
                    const data = await res.json()
                    setForm(prev => ({ ...prev, images: [...prev.images, data.url] }))
                  }
                }} />
                <span className="text-sm text-warm-gray">Upload JPG</span>
              </div>
              {form.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {form.images.map((img, i) => (
                    <div key={i} className="border border-beige-border rounded overflow-hidden">
                      <img src={img} alt="img" className="w-full h-24 object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Agent Name" value={form.agent.name} onChange={e=>updateForm('agent', { ...form.agent, name: e.target.value })} className="w-full px-4 py-2 border border-beige-border rounded"/>
                <input placeholder="Agent Image" value={form.agent.image} onChange={e=>updateForm('agent', { ...form.agent, image: e.target.value })} className="w-full px-4 py-2 border border-beige-border rounded"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.0001" placeholder="Latitude" value={form.coordinates.lat} onChange={e=>updateForm('coordinates', { ...form.coordinates, lat: Number(e.target.value) })} className="w-full px-4 py-2 border border-beige-border rounded"/>
                <input type="number" step="0.0001" placeholder="Longitude" value={form.coordinates.lng} onChange={e=>updateForm('coordinates', { ...form.coordinates, lng: Number(e.target.value) })} className="w-full px-4 py-2 border border-beige-border rounded"/>
              </div>
              <div className="flex gap-3">
                <button onClick={()=>saveProperty(form)} className="px-4 py-2 rounded bg-teal-accent text-white">{editing ? 'Update' : 'Create'}</button>
                <button onClick={()=>setEditing(null)} className="px-4 py-2 rounded bg-gray-300">Clear</button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-12 bg-white p-6 rounded-lg shadow-elegant">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-serif font-semibold">Inquiries</h2>
              <button onClick={loadInquiries} className="px-3 py-1 rounded bg-gray-200">Refresh</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-2">Name</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Phone</th>
                    <th className="p-2">Message</th>
                    <th className="p-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map(i => (
                    <tr key={i.id} className="border-t border-beige-border">
                      <td className="p-2">{i.name}</td>
                      <td className="p-2">{i.email}</td>
                      <td className="p-2">{i.phone}</td>
                      <td className="p-2">{i.message}</td>
                      <td className="p-2">{new Date(i.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                  {inquiries.length === 0 && (
                    <tr><td className="p-2" colSpan={5}>No inquiries</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminPage
