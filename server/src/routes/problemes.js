
import { Router } from 'express';
import mongoose from 'mongoose';

import { Problem, STATUTS_PROBLEME } from '../models/Problem.js';
import { requireAuth } from '../middleware/auth.js';
import { recevoirImages, supprimerImages } from '../middleware/upload.js';
import { badRequest, notFound, forbidden } from '../utils/httpError.js';

const router = Router();
const { isValidObjectId } = mongoose;



router.get('/', async (req, res) => {
  const { statut, categorie, tag, q } = req.query;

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

  if (categorie) {
    if (!isValidObjectId(categorie)) {
      throw badRequest('Identifiant de catégorie invalide');
    }
    filtre.categorie = categorie;
  }

  if (tag) {
    filtre.tags = tag;
  }

  if (q?.trim()) {
    filtre.$text = { $search: q.trim() };
  }

  const [problemes, total] = await Promise.all([
    Problem.find(filtre)
      .populate('auteur', 'prenom nom role')
      .populate('categorie', 'libelle')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Problem.countDocuments(filtre),
  ]);

  res.json({
    problemes,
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

  res.json({ problemes });
});


router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    throw badRequest('Identifiant de problème invalide');
  }

  const lecture = req.query.sansVue === '1'
    ? Problem.findById(id)
    : Problem.findByIdAndUpdate(id, { $inc: { vues: 1 } }, { returnDocument: 'after' });

  const probleme = await lecture
    .populate('auteur', 'prenom nom role')
    .populate('categorie', 'libelle');

  if (!probleme) {
    throw notFound('Problème introuvable');
  }

  res.json({ probleme });
});


router.post(
  '/',
  requireAuth,
  recevoirImages,
  async (req, res) => {
    const images = (req.files || []).map(
      (file) => `/uploads/problems/${file.filename}`
    );

    let probleme;

    try {
      const {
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
        auteur: req.user._id,
        statut: 'OUVERT',
      });
    } catch (error) {
      await supprimerImages(images);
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
  await supprimerImages(probleme.images);

  res.json({
    message: 'Problème supprimé avec succès',
  });
});

export default router;
