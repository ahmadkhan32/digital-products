import React from 'react'
import {createRoot} from 'react-dom/client'
import Store from '../../components/WarisStore.jsx'
import '../../components/waris.css'
const root=createRoot(document.getElementById('root'))
root.render(<p role="status">Loading catalogue…</p>)
fetch('/api/waris-catalog').then(r=>{if(!r.ok)throw Error();return r.json()})
.then(data=>root.render(<Store data={data}/>))
.catch(()=>root.render(<p role="alert">Store unavailable. Please try again later.</p>))
