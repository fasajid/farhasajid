import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts/fonts.css'
import './styles.css'
import './ascend.css'
import App from './Ascend'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
