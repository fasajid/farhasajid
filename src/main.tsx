import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts/fonts.css'
import './styles.css'
import './hall.css'
import App from './App'
import { smoothScroll } from './smooth'

smoothScroll()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
