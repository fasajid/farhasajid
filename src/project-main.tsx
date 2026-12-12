import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts/fonts.css'
import './styles.css'
import './ascend.css'
import './project.css'
import Project from './Project'

// each project page (loreal.html, …) names its project on the root element
const root = document.getElementById('root')!
createRoot(root).render(<StrictMode><Project slug={root.dataset.slug!} /></StrictMode>)
