import {createRoot} from 'react-dom/client'
import Home from './page.jsx'
window.asset=name=>window.skillAssets?.[name]||'assets/'+name
createRoot(document.getElementById('root')).render(<Home/>)
