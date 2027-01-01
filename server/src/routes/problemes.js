
import { Router } from 'express';
import mongoose from 'mongoose';

import { Problem, STATUTS_PROBLEME, TYPES_PUBLICATION } from '../models/Problem.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { recevoirImages, supprimerImages, supprimerPieces } from '../middleware/upload.js';
import { badRequest, notFound, forbidden, unauthorized } from '../utils/httpError.js';
import { nettoyerSuite } from '../utils/moderation.js';
import { avecSuivi, commencantPar, exact, indexTechnologies, problemeDuJour, similaires } from '../utils/publications.js';

const router = Router();
const { isValidObjectId } = mongoose;



router.get('/', optionalAuth, async (req, res) => {
  const { statut, categorie, tag, q, type } = req.query;
  const sansReponse = req.query.sansReponse === '1';

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const skip = (page - 1) * limit;

  const filtre = {};

  if (statut) {
    if (!STATUTS_PROBLEME.includes(statut)) {
      throw badRequest('Statut invalide');
    }
    filtre.statut = statut;
  }

  if (type && !TYPES_PUBLICATION.includes(type)) {
    throw badRequest('Type de publication invalide');
  }

  // Un statut n'a de sens que pour un problème. « null » : documents créés avant le champ `type`.
  const typeVoulu = type || (statut || sansReponse ? 'PROBLEME' : '');
  if (typeVoulu) {
    filtre.type = typeVoulu === 'PROBLEME' ? { $in: ['PROBLEME', null] } : typeVoulu;
  }

  if (sansReponse) {
    filtre.nbReponses = 0;
    filtre.statut ??= { $ne: 'RESOLU' };
  }

  if (categorie) {
    if (!isValidObjectId(categorie)) {
      throw badRequest('Identifiant de catégorie invalide');
    }
    filtre.categorie = categorie;
  }

  if (tag) {
    filtre.tags = exact(tag);
  }

  if (q?.trim()) {
    filtre.$text = { $search: q.trim() };
    // La recherche plein texte ne connaît que les mots entiers : « mong » doit aussi trouver « MongoDB »
    if (!(await Problem.exists(filtre))) {
      delete filtre.$text;
      filtre.$and = q.trim().split(/\s+/).map((mot) => {
        const motif = commencantPar(mot);
        return { $or: [{ titre: motif }, { description: motif }, { tags: motif }] };
      });
    }
  }

  // Fil personnel : technologies suivies, spécialités et communautés rejointes
  if (req.query.fil === 'pour-vous') {
    if (!req.user) throw unauthorized('Connectez-vous pour voir votre fil');
    const technologies = [...req.user.interets, ...req.user.specialites].map(exact);
    filtre.$or = [{ tags: { $in: technologies } }, { categorie: { $in: req.user.communautes } }];
  }

  const [problemes, total] = await Promise.all([
    Problem.find(filtre)
      .populate('auteur', 'prenom nom role avatar')
      .populate('categorie', 'libelle')
      // Le bureau « sans réponse » commence par ceux qui attendent depuis le plus longtemps
      .sort({ createdAt: sansReponse ? 1 : -1 })
      .skip(skip)
      .limit(limit),

    Problem.countDocuments(filtre),
  ]);

  res.json({
    problemes: await avecSuivi(problemes, req.user),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});


router.get('/mes-demandes', requireAuth, async (req, res) => {
  const problemes = await Problem.find({
    auteur: req.user._id,
  })
    .populate('categorie', 'libelle')
    .sort({ createdAt: -1 });

  res.json({ problemes: await avecSuivi(problemes, req.user) });
});

router.get('/a-la-une', optionalAuth, async (req, res) => {
  const probleme = await problemeDuJour();
  res.json({ probleme: probleme ? (await avecSuivi([probleme], req.user))[0] : null });
});

router.get('/technologies', async (req, res) => {
  res.json({ technologies: await indexTechnologies() });
});


router.get('/:id/similaires', async (req, res) => {
  const probleme = await Problem.findById(req.params.id);
  if (!probleme) throw notFound('Publication introuvable');
  res.json({ problemes: await similaires(probleme) });
});

router.get('/:id', optionalAuth, async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    throw badRequest('Identifiant de problème invalide');
  }

  const lecture = req.query.sansVue === '1'
    ? Problem.findById(id)
    : Problem.findByIdAndUpdate(id, { $inc: { vues: 1 } }, { returnDocument: 'after' });

  const probleme = await lecture
    .populate('auteur', 'prenom nom role avatar')
    .populate('categorie', 'libelle');

  if (!probleme) {
    throw notFound('Problème introuvable');
  }

  res.json({ probleme: (await avecSuivi([probleme], req.user))[0] });
});


router.post(
  '/',
  requireAuth,
  recevoirImages,
  async (req, res) => {
    const images = (req.files?.images ?? []).map(
      (file) => `/uploads/problems/${file.filename}`
    );
    const pieces = (req.files?.pieces ?? []).map((file) => ({
      // multer lit le nom en latin1 ; les navigateurs l'envoient en UTF-8
      nom: Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 120),
      chemin: `/uploads/pieces/${file.filename}`,
      taille: file.size,
    }));

    let probleme;

    try {
      const {
        type,
        titre,
        description,
        categorie,
        tags,
        systeme,
        urgent,
      } = req.body;

      if (!titre?.trim() || !description?.trim()) {
        throw badRequest('Le titre et la description sont obligatoires');
      }

      if (type && !TYPES_PUBLICATION.includes(type)) {
        throw badRequest('Type de publication invalide');
      }

      if (categorie && !isValidObjectId(categorie)) {
        throw badRequest('Identifiant de catégorie invalide');
      }

      if (categorie) {
        const categoryExists = await mongoose.model('Category').exists({
          _id: categorie,
        });

        if (!categoryExists) {
          throw badRequest('Catégorie introuvable');
        }
      }

      probleme = await Problem.create({
        type: type || 'PROBLEME',
        titre,
        description,
        categorie: categorie || null,
        tags: tags
          ? (Array.isArray(tags) ? tags : tags.split(','))
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [],
        systeme: systeme || '',
        urgent: urgent === 'true' || urgent === true,
        images,
        pieces,
        auteur: req.user._id,
        statut: 'OUVERT',
      });
    } catch (error) {
      await supprimerImages(images);
      await supprimerPieces(pieces);
      throw error;
    }

    res.status(201).json({ probleme });
  }
);

router.patch('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('Identifiant du problème invalide');
  }

  const probleme = await Problem.findById(id);

  if (!probleme) {
    throw notFound('Problème introuvable');
  }

  if (
    probleme.auteur.toString() !== req.user._id.toString() &&
    req.user.role !== 'Admin'
  ) {
    throw forbidden('Vous ne pouvez pas modifier ce problème');
  }

  const champsAutorises = [
    'titre',
    'description',
    'categorie',
    'tags',
    'systeme',
    'urgent',
  ];

  for (const champ of champsAutorises) {
    if (req.body[champ] !== undefined) {
      probleme[champ] = req.body[champ];
    }
  }

  await probleme.save();

  res.json({
    message: 'Problème modifié avec succès',
    probleme,
  });
});
//
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('Identifiant du problème invalide');
  }

  const probleme = await Problem.findById(id);

  if (!probleme) {
    throw notFound('Problème introuvable');
  }

  if (
    probleme.auteur.toString() !== req.user._id.toString() &&
    req.user.role !== 'Admin'
  ) {
    throw forbidden('Vous ne pouvez pas supprimer ce problème');
  }

  await Problem.findByIdAndDelete(id);
  await nettoyerSuite(probleme);

  res.json({
    message: 'Problème supprimé avec succès',
  });
});

export default router;
