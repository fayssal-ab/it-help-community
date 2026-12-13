/** Réponse temporaire pour une route pas encore codée (parties 2 et 3). À supprimer quand la route est faite. */
export const todo = (partie) => (req, res) =>
  res.status(501).json({ message: `À faire (${partie}) : ${req.method} ${req.baseUrl}${req.path}` });
