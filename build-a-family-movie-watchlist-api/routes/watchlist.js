import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";
import {
  getWatchlist,
  addMovie,
  updateMovie,
  deleteMovie,
} from "../utils/db.js";

const router = Router();

function parseId(value) {
  const num = Number(value);
  return Number.isInteger(num) && String(num) === String(value) ? num : value;
}

router.use(authenticate);

router.get("/:userId", (req, res) => {
  const userId = parseId(req.params.userId);
  const watchlist = getWatchlist(userId);

  if (watchlist === null) {
    return res.status(404).json({ error: "Watchlist not found." });
  }

  return res.status(200).json(watchlist);
});

router.post("/:userId/movies", authorizeModification, (req, res) => {
  const userId = parseId(req.params.userId);
  const createdMovie = addMovie(userId, req.body);

  if (!createdMovie) {
    return res.status(404).json({ error: "User not found." });
  }

  return res.status(201).json(createdMovie);
});

router.put(
  "/:userId/movies/:movieId",
  authorizeModification,
  (req, res) => {
    const userId = parseId(req.params.userId);
    const movieId = parseId(req.params.movieId);
    const updatedMovie = updateMovie(userId, movieId, req.body);

    if (!updatedMovie) {
      return res.status(404).json({ error: "Movie not found." });
    }

    return res.status(200).json(updatedMovie);
  }
);

router.delete(
  "/:userId/movies/:movieId",
  authorizeModification,
  (req, res) => {
    const userId = parseId(req.params.userId);
    const movieId = parseId(req.params.movieId);
    const deleted = deleteMovie(userId, movieId);

    if (!deleted) {
      return res.status(404).json({ error: "Movie not found." });
    }

    return res.status(200).json({ message: "Movie removed from watchlist." });
  }
);

export default router;
