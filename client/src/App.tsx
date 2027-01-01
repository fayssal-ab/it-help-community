import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { GuestOnly, RequireAuth, RequireRole } from './auth/guards'
import Layout from './components/Layout'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'
import Profil from './pages/Profil'
import FilProblemes from './pages/problemes/FilProblemes'
import Recherche from './pages/problemes/Recherche'
import DetailProbleme from './pages/problemes/DetailProbleme'
import PublierProbleme from './pages/problemes/PublierProbleme'
import ModifierProbleme from './pages/problemes/ModifierProbleme'
import MesDemandes from './pages/problemes/MesDemandes'
import Categories from './pages/categories/Categories'
import SansReponse from './pages/problemes/SansReponse'
import Technologies from './pages/problemes/Technologies'
import Signets from './pages/problemes/Signets'
import Communautes from './pages/communautes/Communautes'
import Communaute from './pages/communautes/Communaute'
import Salons from './pages/salons/Salons'
import Salon from './pages/salons/Salon'
import Membre from './pages/membres/Membre'
import Administration from './pages/admin/Administration'
import Notifications from './pages/notifications/Notifications'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/inscription" element={<Inscription />} />
          </Route>

          <Route element={<Layout />}>
            <Route path="/" element={<FilProblemes />} />
            {/* Partie 2 — consultation et recherche, ouvertes aux visiteurs */}
            <Route path="/problemes" element={<FilProblemes />} />
            <Route path="/recherche" element={<Recherche />} />
            <Route path="/problemes/:id" element={<DetailProbleme />} />
            <Route path="/sans-reponse" element={<SansReponse />} />
            <Route path="/technologies" element={<Technologies />} />
            {/* Vie de la communauté */}
            <Route path="/salons" element={<Salons />} />
            <Route path="/communautes" element={<Communautes />} />
            <Route path="/communautes/:id" element={<Communaute />} />
            <Route path="*" element={<NotFound />} />

            <Route element={<RequireAuth />}>
              {/* Partie 1 — Fayssal */}
              <Route path="/profil" element={<Profil />} />
              <Route path="/membres/:id" element={<Membre />} />
              <Route path="/salons/:id" element={<Salon />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/signets" element={<Signets />} />
              {/* Partie 2 — membres */}
              <Route path="/problemes/nouveau" element={<PublierProbleme />} />
              <Route path="/problemes/:id/modifier" element={<ModifierProbleme />} />
              <Route path="/mes-demandes" element={<MesDemandes />} />
              <Route element={<RequireRole roles={['Admin']} />}>
                {/* Partie 3 */}
                <Route path="/admin" element={<Administration />} />
                {/* Partie 2 */}
                <Route path="/admin/categories" element={<Categories />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
