import { Router } from 'express';
import mongoose from 'mongoose';

import { Category } from '../models/Category.js';
import { Problem } from '../models/Problem.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';

const router = Router();

router.get('/', async (req, res) => {
  const categories = await Category.find().sort({ libelle: 1 });

  res.json({ categories });
});


router.post('/', requireAuth, requireRole('Admin'), async (req, res) => {
  const { libelle, description } = req.body;

  if (!libelle || !libelle.trim()) {
    throw badRequest('Le libellé de la catégorie est obligatoire');
  }

  try {
    const categorie = await Category.create({
      libelle: libelle.trim(),
      description: description?.trim() || '',
    });

    res.status(201).json({ categorie });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict('Cette catégorie existe déjà');
    }

    throw error;
  }
});

router.patch('/:id', requireAuth, requireRole('Admin'), async (req, res) => {
  const { id } = req.params;
  const { libelle, description } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('Identifiant de catégorie invalide');
  }

  const categorie = await Category.findById(id);

  if (!categorie) {
    throw notFound('Catégorie introuvable');
  }

  if (libelle !== undefined) {
    if (!libelle.trim()) {
      throw badRequest('Le libellé est obligatoire');
    }

    categorie.libelle = libelle.trim();
  }

  if (description !== undefined) {
    categorie.description = description.trim();
  }

  try {
    await categorie.save();
    res.json({
      message: 'Catégorie modifiée avec succès',
      categorie,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict('Cette catégorie existe déjà');
    }

    throw error;
  }
});

router.delete('/:id', requireAuth, requireRole('Admin'), async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('Identifiant de catégorie invalide');
  }

  const categorie = await Category.findById(id);

  if (!categorie) {
    throw notFound('Catégorie introuvable');
  }

  const utilisations = await Problem.countDocuments({ categorie: id });

  if (utilisations > 0) {
    throw conflict(`Cette catégorie est utilisée par ${utilisations} problème${utilisations > 1 ? 's' : ''} : elle ne peut pas être supprimée`);
  }

  await Category.findByIdAndDelete(id);

  res.json({
    message: 'Catégorie supprimée avec succès',
  });
});

export default router;
