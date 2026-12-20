import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { GuestOnly, RequireAuth, RequireRole } from './auth/guards'
import Layout from './components/Layout'
import Accueil from './pages/Accueil'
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
import AFaire from './pages/AFaire'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route element={<GuestOnly />}>
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/inscription" element={<Inscription />} />
          </Route>

          <Route element={<Layout />}>
            {/* Partie 2 — consultation et recherche, ouvertes aux visiteurs */}
            <Route path="/problemes" element={<FilProblemes />} />
            <Route path="/recherche" element={<Recherche />} />
            <Route path="/problemes/:id" element={<DetailProbleme />} />

            <Route element={<RequireAuth />}>
              {/* Partie 1 — Fayssal */}
              <Route path="/profil" element={<Profil />} />
              {/* Partie 2 — membres */}
              <Route path="/problemes/nouveau" element={<PublierProbleme />} />
              <Route path="/problemes/:id/modifier" element={<ModifierProbleme />} />
              <Route path="/mes-demandes" element={<MesDemandes />} />
              <Route element={<RequireRole roles={['Admin']} />}>
                {/* Partie 3 */}
                <Route path="/admin" element={<AFaire titre="Administration" partie={3} besoins="BF09" maquette="10_admin" />} />
                {/* Partie 2 */}
                <Route path="/admin/categories" element={<Categories />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
