import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { GuestOnly, RequireAuth, RequireRole } from './auth/guards'
import Layout from './components/Layout'
import Accueil from './pages/Accueil'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'
import Profil from './pages/Profil'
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

          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              {/* Partie 1 — Fayssal */}
              <Route path="/profil" element={<Profil />} />
              {/* Partie 2 — remplacer AFaire par les vraies pages */}
              <Route path="/problemes" element={<AFaire titre="Fil des problèmes" partie={2} besoins="BF04, BF07" maquette="04_fil_problemes" />} />
              <Route path="/problemes/nouveau" element={<AFaire titre="Publier un problème" partie={2} besoins="BF03" maquette="05_publier" />} />
              <Route path="/recherche" element={<AFaire titre="Recherche" partie={2} besoins="BF07" maquette="07_recherche" />} />
              <Route path="/mes-demandes" element={<AFaire titre="Mes demandes" partie={2} besoins="BF03, BF08" maquette="08_mes_demandes" />} />
              {/* Partie 3 */}
              <Route path="/problemes/:id" element={<AFaire titre="Détail d'un problème" partie={3} besoins="BF05, BF06, BF08" maquette="06_detail_probleme" />} />
              <Route element={<RequireRole roles={['Admin']} />}>
                <Route path="/admin" element={<AFaire titre="Administration" partie={3} besoins="BF09" maquette="10_admin" />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
